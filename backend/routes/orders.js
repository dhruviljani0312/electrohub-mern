import express from 'express';
import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';
import { sendOrderNotifications } from '../services/notificationService.js';

const router = express.Router();
router.use(protect);

router.post('/', asyncHandler(async (req, res) => {
  const { items, shippingAddress, deliveryMethod = 'standard', paymentMethod = 'cod' } = req.body;
  if (!Array.isArray(items) || !items.length || items.length > 25)
    return res.status(400).json({ message: 'Provide between 1 and 25 cart items.' });
  const required = ['fullName', 'phone', 'address', 'city', 'postalCode'];
  if (!shippingAddress || required.some((key) => !String(shippingAddress[key] || '').trim()))
    return res.status(400).json({ message: 'Please complete all shipping details.' });
  if (!['standard', 'express'].includes(deliveryMethod))
    return res.status(400).json({ message: 'Choose a valid delivery method.' });
  if (paymentMethod !== 'cod')
    return res.status(400).json({ message: 'Cash on delivery is the only supported payment method.' });

  const quantities = new Map();
  for (const item of items) {
    if (!item || !mongoose.isValidObjectId(item.product))
      return res.status(400).json({ message: 'One of the cart items is invalid.' });
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100)
      return res.status(400).json({ message: 'Each item quantity must be between 1 and 100.' });
    const productId = String(item.product);
    const combinedQuantity = (quantities.get(productId) || 0) + quantity;
    if (combinedQuantity > 100)
      return res.status(400).json({ message: 'Each item quantity must be between 1 and 100.' });
    quantities.set(productId, combinedQuantity);
  }

  const products = await Product.find({ _id: { $in: [...quantities.keys()] } });
  const productsById = new Map(products.map((product) => [String(product._id), product]));
  const normalized = [];
  let subtotal = 0;
  for (const [productId, quantity] of quantities) {
    const product = productsById.get(productId);
    if (!product) return res.status(400).json({ message: 'One of the cart items is invalid.' });
    if (product.stock < quantity)
      return res.status(409).json({ message: `${product.name} does not have enough stock.` });
    normalized.push({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity
    });
    subtotal += product.price * quantity;
  }

  const reserved = [];
  const restoreReservations = async () => {
    if (!reserved.length) return;
    const results = await Promise.all(reserved.map((item) => Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity, salesCount: -item.quantity } }
    )));
    if (results.some((result) => result.modifiedCount !== 1))
      throw new Error('Some reserved inventory could not be restored after the order failed.');
    reserved.length = 0;
  };

  const normalizedDelivery = deliveryMethod;
  const shippingFee = normalizedDelivery === 'express' ? 99 : 0;
  const total = subtotal + shippingFee;
  let order;
  try {
    for (const item of normalized) {
      const reservation = await Product.updateOne(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, salesCount: item.quantity } }
      );
      if (reservation.modifiedCount !== 1) {
        await restoreReservations();
        return res.status(409).json({ message: `${item.name} does not have enough stock.` });
      }
      reserved.push(item);
    }

    order = await Order.create({
      user: req.user._id,
      items: normalized,
      shippingAddress,
      subtotal,
      shippingFee,
      deliveryMethod: normalizedDelivery,
      paymentMethod,
      total,
      statusHistory: [{ status: 'Placed', note: 'Order confirmed and queued for fulfillment.' }]
    });
  } catch (error) {
    try {
      await restoreReservations();
    } catch (rollbackError) {
      rollbackError.cause = error;
      throw rollbackError;
    }
    throw error;
  }
  void sendOrderNotifications(req.user, order, 'placed').catch((error) =>
    console.error('Placed order notification failed:', error.message)
  );
  res.status(201).json(order);
}));

router.get('/mine', asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
}));

router.get('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: 'Order not found.' });
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  res.json(order);
}));

export default router;
