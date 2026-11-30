import express from 'express';
import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.post('/', asyncHandler(async (req, res) => {
  const { items, shippingAddress, deliveryMethod = 'standard', paymentMethod = 'cod' } = req.body;
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: 'Your cart is empty.' });
  const required = ['fullName', 'phone', 'address', 'city', 'postalCode'];
  if (!shippingAddress || required.some((k) => !String(shippingAddress[k] || '').trim()))
    return res.status(400).json({ message: 'Please complete all shipping details.' });

  const normalized = [];
  let subtotal = 0;
  for (const item of items) {
    const product = await Product.findById(item.product);
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1)
      return res.status(400).json({ message: 'One of the cart items is invalid.' });
    if (product.stock < quantity)
      return res.status(400).json({ message: `${product.name} does not have enough stock.` });
    normalized.push({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity
    });
    subtotal += product.price * quantity;
  }

  for (const item of normalized) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: -item.quantity, salesCount: item.quantity } }
    );
  }

  const normalizedDelivery = deliveryMethod === 'express' ? 'express' : 'standard';
  const shippingFee = normalizedDelivery === 'express' ? 99 : 0;
  const total = subtotal + shippingFee;

  const order = await Order.create({
    user: req.user._id,
    items: normalized,
    shippingAddress,
    subtotal,
    shippingFee,
    deliveryMethod: normalizedDelivery,
    paymentMethod: paymentMethod || 'cod',
    total,
    statusHistory: [{ status: 'Placed', note: 'Order confirmed and queued for fulfillment.' }]
  });
  res.status(201).json(order);
}));

router.get('/mine', asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  res.json(order);
}));

export default router;
