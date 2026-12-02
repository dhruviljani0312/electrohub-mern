import express from 'express';
import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { sendOrderNotifications } from '../services/notificationService.js';

const router = express.Router();
router.use(protect, adminOnly);

router.get('/orders', asyncHandler(async (req, res) => {
  res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }));
}));

router.get('/users', asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
  const orderStats = await Order.aggregate([
    { $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$total' } } }
  ]);
  const statMap = new Map(orderStats.map((s) => [String(s._id), s]));
  res.json(users.map((u) => ({
    ...u,
    orderCount: statMap.get(String(u._id))?.orderCount || 0,
    totalSpent: statMap.get(String(u._id))?.totalSpent || 0
  })));
}));

router.get('/analytics', asyncHandler(async (req, res) => {
  const [products, orders, customerCount] = await Promise.all([
    Product.find().lean(),
    Order.find().populate('user', 'name email').sort({ createdAt: 1 }).lean(),
    User.countDocuments({ role: 'user' })
  ]);

  const validOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const lowStockProducts = products.filter((p) => p.stock <= 10).sort((a, b) => a.stock - b.stock);

  const statusCounts = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length
  }));

  const categoryMap = new Map();
  for (const p of products) {
    const entry = categoryMap.get(p.category) || { category: p.category, products: 0, stock: 0, revenue: 0 };
    entry.products += 1;
    entry.stock += p.stock || 0;
    categoryMap.set(p.category, entry);
  }
  const productCategory = new Map(products.map((p) => [String(p._id), p.category]));
  for (const o of validOrders) {
    for (const item of o.items || []) {
      const cat = productCategory.get(String(item.product)) || 'Other';
      const entry = categoryMap.get(cat) || { category: cat, products: 0, stock: 0, revenue: 0 };
      entry.revenue += (item.price || 0) * (item.quantity || 0);
      categoryMap.set(cat, entry);
    }
  }

  const dailyMap = new Map();
  for (const o of validOrders) {
    const day = new Date(o.createdAt).toISOString().slice(0, 10);
    const cur = dailyMap.get(day) || { date: day, revenue: 0, orders: 0 };
    cur.revenue += o.total || 0;
    cur.orders += 1;
    dailyMap.set(day, cur);
  }

  res.json({
    summary: {
      totalRevenue,
      totalOrders: orders.length,
      totalCustomers: customerCount,
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length
    },
    ordersByStatus: statusCounts,
    categoryBreakdown: Array.from(categoryMap.values()),
    revenueTimeline: Array.from(dailyMap.values()),
    lowStockProducts,
    topProducts: [...products].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0)).slice(0, 5)
  });
}));

router.post('/products', asyncHandler(async (req, res) => res.status(201).json(await Product.create(req.body))));

router.put('/products/:id', asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json(product);
}));

router.delete('/products/:id', asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json({ message: 'Product deleted.' });
}));

router.patch('/orders/:id', asyncHandler(async (req, res) => {
  const allowed = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid order status.' });
  const order = await Order.findById(req.params.id).populate('user');
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  if (order.status === req.body.status)
    return res.json(order);
  const previousStatus = order.status;
  order.status = req.body.status;
  order.statusHistory.push({ status: req.body.status, note: `Updated by admin to ${req.body.status}.` });

  if (req.body.status === 'Cancelled' && previousStatus !== 'Cancelled') {
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity, salesCount: -item.quantity } }
      );
    }
  }
  await order.save();
  const notificationEvent = req.body.status === 'Processing'
    ? 'confirmed'
    : req.body.status === 'Delivered'
      ? 'delivered'
      : req.body.status === 'Cancelled'
        ? 'cancelled'
        : null;
  if (notificationEvent) {
    void sendOrderNotifications(order.user, order, notificationEvent).catch((error) =>
      console.error(`${notificationEvent} order notification failed:`, error.message)
    );
  }
  res.json(order);
}));

export default router;
