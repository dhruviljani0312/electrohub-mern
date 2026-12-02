import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';
import { sendWelcomeEmail, sendPasswordResetEmail } from '../services/emailService.js';
import passport from 'passport';
import googleOauth from 'passport-google-oauth20';
import facebookOauth from 'passport-facebook';
import microsoftOauth from 'passport-microsoft';

const router = express.Router();
const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

async function findOrCreateSocialUser(profile, provider) {
  const providerField = `${provider}Id`;
  const email = profile.emails?.[0]?.value?.trim().toLowerCase();
  if (!email) throw new Error(`This ${provider} account did not provide a verified email address.`);

  let user = await User.findOne({ [providerField]: profile.id });
  if (!user) {
    user = await User.findOne({ email });
  }
  if (!user) {
    user = await User.create({
      name: profile.displayName || email.split('@')[0],
      email,
      password: await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12),
      [providerField]: profile.id,
      authProviders: [provider]
    });
  } else {
    if (!user[providerField]) user[providerField] = profile.id;
    if (!user.authProviders?.includes(provider)) user.authProviders.push(provider);
    await user.save();
  }
  return user;
}

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new googleOauth.Strategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
    scope: ['profile', 'email']
  }, async (_accessToken, _refreshToken, profile, done) => {
    try { done(null, await findOrCreateSocialUser(profile, 'google')); }
    catch (error) { done(error); }
  }));
}

if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(new facebookOauth.Strategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: process.env.FACEBOOK_CALLBACK_URL || 'http://localhost:5000/api/auth/facebook/callback',
    profileFields: ['id', 'displayName', 'emails']
  }, async (_accessToken, _refreshToken, profile, done) => {
    try { done(null, await findOrCreateSocialUser(profile, 'facebook')); }
    catch (error) { done(error); }
  }));
}

if (process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET) {
  passport.use(new microsoftOauth.Strategy({
    clientID: process.env.MICROSOFT_CLIENT_ID,
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
    callbackURL: process.env.MICROSOFT_CALLBACK_URL || 'http://localhost:5000/api/auth/microsoft/callback',
    scope: ['user.read'],
    tenant: 'common'
  }, async (_accessToken, _refreshToken, profile, done) => {
    try { done(null, await findOrCreateSocialUser(profile, 'microsoft')); }
    catch (error) { done(error); }
  }));
}
const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || '',
  phoneVerified: Boolean(user.phoneVerified),
  notificationPreferences: {
    email: user.notificationPreferences?.email !== false,
    sms: user.notificationPreferences?.sms === true
  },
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
  void sendWelcomeEmail(user).catch((error) => console.error('Welcome email failed:', error.message));
  res.status(201).json({ token: tokenFor(user._id), user: safeUser(user) });
}));

const resetAttempts = new Map();
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const genericMessage = 'If an account exists for that email, password reset instructions have been sent.';
  if (!email) return res.status(400).json({ message: 'Please enter your email address.' });

  const now = Date.now();
  let attempt = resetAttempts.get(email) || { count: 0, resetAt: now + 15 * 60 * 1000 };
  if (now > attempt.resetAt) {
    attempt = { count: 0, resetAt: now + 15 * 60 * 1000 };
  }
  attempt.count += 1;
  resetAttempts.set(email, attempt);
  if (attempt.count > 5) return res.status(429).json({ message: 'Too many reset requests. Please try again later.' });

  const user = await User.findOne({ email });
  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.passwordResetExpires = new Date(Date.now() + Number(process.env.PASSWORD_RESET_TOKEN_EXPIRY_MINUTES || 20) * 60 * 1000);
    await user.save();
    const baseUrl = (process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
    void sendPasswordResetEmail(user, `${baseUrl}/reset-password/${rawToken}`).catch((error) =>
      console.error('Password reset email failed:', error.message)
    );
  }
  res.json({ message: genericMessage });
}));

router.post('/reset-password', asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || typeof password !== 'string' || password.length < 6)
    return res.status(400).json({ message: 'Provide a valid reset token and a password of at least 6 characters.' });
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: new Date() }
  }).select('+passwordResetTokenHash +passwordResetExpires');
  if (!user) return res.status(400).json({ message: 'This password reset link is invalid or has expired.' });
  user.password = await bcrypt.hash(password, 12);
  user.passwordResetTokenHash = null;
  user.passwordResetExpires = null;
  await user.save();
  res.json({ message: 'Password reset successfully. You can now sign in.' });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });
  if (!user || !(await bcrypt.compare(password || '', user.password)))
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  res.json({ token: tokenFor(user._id), user: safeUser(user) });
}));

function requireOAuthProvider(provider) {
  return (req, res, next) => {
    if (!passport._strategy(provider)) {
      const baseUrl = (process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
      return res.redirect(`${baseUrl}/login?oauth_error=${encodeURIComponent(`${provider} login is not configured`)}`);
    }
    next();
  };
}

function completeOAuth(provider) {
  return (req, res) => {
    if (!req.user) {
      const baseUrl = (process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
      return res.redirect(`${baseUrl}/login?oauth_error=${encodeURIComponent('Social login could not be completed')}`);
    }
    const baseUrl = (process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
    const fragment = new URLSearchParams({
      token: tokenFor(req.user._id),
      provider
    }).toString();
    res.redirect(`${baseUrl}/oauth/callback#${fragment}`);
  };
}

router.get('/google', requireOAuthProvider('google'), passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/api/auth/oauth-failure/google' }), completeOAuth('google'));

router.get('/facebook', requireOAuthProvider('facebook'), passport.authenticate('facebook', { scope: ['email'], session: false }));
router.get('/facebook/callback', passport.authenticate('facebook', { session: false, failureRedirect: '/api/auth/oauth-failure/facebook' }), completeOAuth('facebook'));

router.get('/microsoft', requireOAuthProvider('microsoft'), passport.authenticate('microsoft', { session: false, prompt: 'select_account' }));
router.get('/microsoft/callback', passport.authenticate('microsoft', { session: false, failureRedirect: '/api/auth/oauth-failure/microsoft' }), completeOAuth('microsoft'));

router.get('/oauth-failure/:provider', (req, res) => {
  const baseUrl = (process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  res.redirect(`${baseUrl}/login?oauth_error=${encodeURIComponent(`${req.params.provider} login was cancelled or failed`)}`);
});

router.get('/me', protect, (req, res) => res.json({ user: safeUser(req.user) }));

router.patch('/profile', protect, asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: 'Name is required.' });
  const normalizedPhone = String(phone || '').trim();
  const phoneChanged = normalizedPhone !== (req.user.phone || '');
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name: name.trim(), phone: normalizedPhone, phoneVerified: phoneChanged ? false : req.user.phoneVerified },
    { new: true }
  ).select('-password');
  res.json({ user: safeUser(user) });
}));

router.get('/notification-preferences', protect, (req, res) => {
  res.json({
    phone: req.user.phone || '',
    phoneVerified: Boolean(req.user.phoneVerified),
    preferences: {
      email: req.user.notificationPreferences?.email !== false,
      sms: req.user.notificationPreferences?.sms === true
    }
  });
});

router.put('/notification-preferences', protect, asyncHandler(async (req, res) => {
  const email = typeof req.body.email === 'boolean' ? req.body.email : req.user.notificationPreferences?.email !== false;
  const sms = typeof req.body.sms === 'boolean' ? req.body.sms : req.user.notificationPreferences?.sms === true;
  const phone = String(req.body.phone || req.user.phone || '').trim();
  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      phone,
      notificationPreferences: { email, sms },
      phoneVerified: phone === (req.user.phone || '') ? Boolean(req.user.phoneVerified) : false
    },
    { new: true }
  );
  res.json({
    phone: user.phone || '',
    phoneVerified: Boolean(user.phoneVerified),
    preferences: safeUser(user).notificationPreferences
  });
}));

router.get('/notifications', protect, asyncHandler(async (req, res) => {
  res.json(await Notification.find({ user: req.user._id }).populate('order', 'status total').sort({ createdAt: -1 }).limit(100));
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
