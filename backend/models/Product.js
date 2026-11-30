import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true }
}, { timestamps: true });

const specSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true },
  value: { type: String, required: true, trim: true }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  brand: { type: String, trim: true, default: 'ElectroHub' },
  description: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, default: 0, min: 0 },
  image: { type: String, default: '' },
  images: { type: [String], default: [] },
  stock: { type: Number, default: 0, min: 0 },
  featured: { type: Boolean, default: false },
  badge: { type: String, trim: true, default: '' },
  rating: { type: Number, default: 4.7, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0, min: 0 },
  salesCount: { type: Number, default: 0, min: 0 },
  specs: { type: [specSchema], default: [] },
  reviews: { type: [reviewSchema], default: [] }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
