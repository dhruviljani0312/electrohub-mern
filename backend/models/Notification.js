import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null, index: true },
  event: { type: String, required: true },
  channel: { type: String, enum: ['email', 'sms'], required: true },
  status: { type: String, enum: ['sent', 'failed', 'skipped'], default: 'skipped' },
  providerMessageId: { type: String, default: '' },
  error: { type: String, default: '' },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, default: null }
}, { timestamps: true });

notificationSchema.index({ user: 1, order: 1, event: 1, channel: 1 }, { unique: true, sparse: true });

export default mongoose.model('Notification', notificationSchema);
