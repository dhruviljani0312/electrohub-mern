import express from 'express';
import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const withReviewStats = (product, includeReviews = true) => {
  const result = product.toObject();
  const reviews = result.reviews || [];
  result.reviewCount = reviews.length;
  result.rating = reviews.length
    ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
    : 0;
  if (!includeReviews) delete result.reviews;
  return result;
};

router.get('/', asyncHandler(async (req, res) => {
  const { search, category, featured, brand, minPrice, maxPrice, minRating, inStock, badge, sort } = req.query;
  if (search !== undefined && typeof search !== 'string')
    return res.status(400).json({ message: 'Search must be a single text value.' });
  if (search && search.length > 100)
    return res.status(400).json({ message: 'Search must be 100 characters or fewer.' });

  const numericFilters = [minPrice, maxPrice, minRating].filter((value) => value !== undefined && value !== '');
  if (numericFilters.some((value) => typeof value !== 'string' || !Number.isFinite(Number(value))))
    return res.status(400).json({ message: 'Price and rating filters must be valid numbers.' });

  const min = minPrice === undefined || minPrice === '' ? null : Number(minPrice);
  const max = maxPrice === undefined || maxPrice === '' ? null : Number(maxPrice);
  const minimumRating = minRating === undefined || minRating === '' ? null : Number(minRating);
  if ((min !== null && min < 0) || (max !== null && max < 0) || (min !== null && max !== null && min > max))
    return res.status(400).json({ message: 'Provide a valid price range.' });
  if (minimumRating !== null && (minimumRating < 0 || minimumRating > 5))
    return res.status(400).json({ message: 'Minimum rating must be between 0 and 5.' });

  const filter = {};
  if (category && category !== 'All') filter.category = category;
  if (featured === 'true') filter.featured = true;
  if (brand && brand !== 'All') filter.brand = brand;
  if (badge && badge !== 'All') filter.badge = badge;
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (min !== null || max !== null) {
    filter.price = {};
    if (min !== null) filter.price.$gte = min;
    if (max !== null) filter.price.$lte = max;
  }
  if (search?.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedSearch, 'i');
    filter.$or = [
      { name: searchRegex },
      { brand: searchRegex },
      { category: searchRegex },
      { description: searchRegex }
    ];
  }

  const sortKey = typeof sort === 'string' ? sort : 'newest';
  const sortMap = {
    'price-low': { price: 1 },
    'price-high': { price: -1 },
    'newest': { createdAt: -1 }
  };
  const products = await Product.find(filter).sort(sortMap[sortKey] || sortMap.newest);
  let result = products.map((product) => withReviewStats(product, false));
  if (minimumRating !== null) result = result.filter((product) => product.rating >= minimumRating);
  if (sortKey === 'rating') {
    result.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  }
  res.json(result);
}));

router.get('/reviews/featured', asyncHandler(async (_req, res) => {
  const reviews = await Product.aggregate([
    { $match: { 'reviews.0': { $exists: true } } },
    { $unwind: '$reviews' },
    { $sort: { 'reviews.createdAt': -1 } },
    { $limit: 3 },
    {
      $project: {
        _id: '$reviews._id',
        name: '$reviews.name',
        rating: '$reviews.rating',
        comment: '$reviews.comment',
        productId: '$_id',
        productName: '$name'
      }
    }
  ]);
  res.json(reviews);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: 'Product not found.' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json(withReviewStats(product));
}));

router.post('/:id/reviews', protect, asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const numericRating = Number(rating);
  const reviewText = typeof comment === 'string' ? comment.trim() : '';
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5 || !reviewText || reviewText.length > 1000) {
    return res.status(400).json({ message: 'Provide a rating from 1 to 5 and a review of 1,000 characters or fewer.' });
  }
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: 'Product not found.' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });

  const existing = product.reviews.find((review) => String(review.user) === String(req.user._id));
  if (existing) {
    existing.rating = numericRating;
    existing.comment = reviewText;
    existing.name = req.user.name;
  } else {
    product.reviews.unshift({
      user: req.user._id,
      name: req.user.name,
      rating: numericRating,
      comment: reviewText
    });
  }

  const totalCount = product.reviews.length;
  product.rating = Number((product.reviews.reduce((sum, review) => sum + review.rating, 0) / totalCount).toFixed(1));
  product.reviewCount = totalCount;
  await product.save();
  res.status(201).json(withReviewStats(product));
}));

export default router;
