import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  note: { type: String, default: '' },
  at: { type: Date, default: Date.now }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String,
    image: String,
    price: Number,
    quantity: Number
  }],
  shippingAddress: {
    fullName: String,
    phone: String,
    address: String,
    city: String,
    postalCode: String
  },
  subtotal: { type: Number, default: 0 },
  shippingFee: { type: Number, default: 0 },
  deliveryMethod: { type: String, enum: ['standard', 'express'], default: 'standard' },
  paymentMethod: { type: String, default: 'cod' },
  total: { type: Number, required: true },
  status: { type: String, enum: ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'], default: 'Placed' },
  statusHistory: { type: [statusHistorySchema], default: [] }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
