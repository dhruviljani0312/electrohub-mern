import Notification from '../models/Notification.js';
import { sendOrderEmail } from './emailService.js';
import { sendSms } from './smsService.js';

export async function recordNotification({ user, order, event, channel, send }) {
  if (!user) return;
  const preferences = user.notificationPreferences || { email: true, sms: false };
  if ((channel === 'email' && preferences.email === false) || (channel === 'sms' && preferences.sms !== true)) return;

  const existing = await Notification.findOne({
    user: user._id,
    order: order?._id || null,
    event,
    channel
  });
  if (existing?.status === 'sent') return existing;

  const record = existing || await Notification.create({
    user: user._id,
    order: order?._id || null,
    event,
    channel,
    status: 'skipped'
  });
  record.attempts += 1;
  try {
    const result = await send();
    record.status = result?.skipped ? 'skipped' : 'sent';
    record.providerMessageId = result?.messageId || '';
    record.error = result?.reason || '';
    record.sentAt = record.status === 'sent' ? new Date() : null;
  } catch (error) {
    record.status = 'failed';
    record.error = error.message?.slice(0, 500) || 'Delivery failed';
  }
  await record.save();
  return record;
}

export async function sendOrderNotifications(user, order, event) {
  const id = String(order._id).slice(-7).toUpperCase();
  const messages = {
    placed: `Your Electronic Hub order #${id} has been successfully placed. Thank you for shopping with us!`,
    confirmed: `Your Electronic Hub order #${id} has been confirmed and is being processed.`,
    cancelled: `Your Electronic Hub order #${id} has been cancelled. Please contact our support team if you need assistance.`,
    delivered: `Your Electronic Hub order #${id} has been successfully delivered. Thank you for shopping with Electronic Hub!`
  };
  await Promise.all([
    recordNotification({
      user, order, event, channel: 'email',
      send: () => sendOrderEmail(user, order, event)
    }),
    recordNotification({
      user, order, event, channel: 'sms',
      send: () => sendSms(user.phoneVerified ? user.phone : '', messages[event])
    })
  ]);
}
