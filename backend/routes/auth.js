import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || '',
  addresses: user.addresses || [],
  wishlist: (user.wishlist || []).map((id) => String(id))
});

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim() || !password || password.length < 6)
    return res.status(400).json({ message: 'Enter your name, a valid email and a password of at least 6 characters.' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ message: 'An account with this email already exists.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: tokenFor(user._id), user: safeUser(user) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });
  if (!user || !(await bcrypt.compare(password || '', user.password)))
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  res.json({ token: tokenFor(user._id), user: safeUser(user) });
}));

router.get('/me', protect, (req, res) => res.json({ user: safeUser(req.user) }));

router.patch('/profile', protect, asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: 'Name is required.' });
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name: name.trim(), phone: String(phone || '').trim() },
    { new: true }
  ).select('-password');
  res.json({ user: safeUser(user) });
}));

router.patch('/password', protect, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6)
    return res.status(400).json({ message: 'Provide your current password and a new password of at least 6 characters.' });
  const user = await User.findById(req.user._id);
  if (!(await bcrypt.compare(currentPassword, user.password)))
    return res.status(400).json({ message: 'Current password is incorrect.' });
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: 'Password updated successfully.' });
}));

router.post('/addresses', protect, asyncHandler(async (req, res) => {
  const { label, fullName, phone, address, city, postalCode, isDefault } = req.body;
  if (![fullName, phone, address, city, postalCode].every((v) => String(v || '').trim()))
    return res.status(400).json({ message: 'Complete all address fields.' });
  const user = await User.findById(req.user._id);
  if (isDefault) user.addresses.forEach((a) => { a.isDefault = false; });
  user.addresses.push({
    label: String(label || 'Home').trim(),
    fullName: fullName.trim(),
    phone: phone.trim(),
    address: address.trim(),
    city: city.trim(),
    postalCode: postalCode.trim(),
    isDefault: Boolean(isDefault) || user.addresses.length === 0
  });
  await user.save();
  res.status(201).json({ user: safeUser(user) });
}));

router.delete('/addresses/:addressId', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter((a) => String(a._id) !== req.params.addressId);
  if (user.addresses.length && !user.addresses.some((a) => a.isDefault)) {
    user.addresses[0].isDefault = true;
  }
  await user.save();
  res.json({ user: safeUser(user) });
}));

router.post('/wishlist/:productId', protect, asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  const user = await User.findById(req.user._id);
  const exists = user.wishlist.some((id) => String(id) === req.params.productId);
  if (exists) {
    user.wishlist = user.wishlist.filter((id) => String(id) !== req.params.productId);
  } else {
    user.wishlist.push(product._id);
  }
  await user.save();
  res.json({ user: safeUser(user), wishlisted: !exists });
}));

export default router;
