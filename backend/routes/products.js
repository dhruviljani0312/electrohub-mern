import express from 'express';
import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const { search, category, featured, brand, minPrice, maxPrice, minRating, inStock, badge, sort } = req.query;
  const filter = {};
  if (category && category !== 'All') filter.category = category;
  if (featured === 'true') filter.featured = true;
  if (brand && brand !== 'All') filter.brand = brand;
  if (badge && badge !== 'All') filter.badge = badge;
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }
  if (minRating !== undefined && minRating !== '') {
    filter.rating = { $gte: Number(minRating) };
  }
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const sortMap = {
    'price-low': { price: 1 },
    'price-high': { price: -1 },
    'popular': { salesCount: -1, reviewCount: -1 },
    'rating': { rating: -1, reviewCount: -1 },
    'newest': { createdAt: -1 }
  };
  const sorting = sortMap[sort] || { createdAt: -1 };
  res.json(await Product.find(filter).sort(sorting));
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json(product);
}));

router.post('/:id/reviews', protect, asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5 || !String(comment || '').trim()) {
    return res.status(400).json({ message: 'Provide a rating (1-5) and a short review.' });
  }
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });

  const existing = product.reviews.find((r) => String(r.user) === String(req.user._id));
  if (existing) {
    existing.rating = numericRating;
    existing.comment = comment.trim();
    existing.name = req.user.name;
  } else {
    product.reviews.unshift({
      user: req.user._id,
      name: req.user.name,
      rating: numericRating,
      comment: comment.trim()
    });
  }

  const totalCount = product.reviews.length;
  const avg = totalCount
    ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / totalCount
    : product.rating;
  product.rating = Number(avg.toFixed(1));
  product.reviewCount = totalCount;
  await product.save();
  res.status(201).json(product);
}));

export default router;
