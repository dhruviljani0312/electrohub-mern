import nodemailer from 'nodemailer';

const enabled = () => process.env.EMAIL_NOTIFICATIONS_ENABLED !== 'false';

function transporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

function layout(title, content) {
  return `<!doctype html><html><body style="margin:0;background:#f4f7fb;font-family:Arial,sans-serif;color:#172033">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:16px;overflow:hidden">
  <tr><td style="padding:24px 32px;background:#2563eb;color:#fff;font-size:22px;font-weight:bold">electrohub.</td></tr>
  <tr><td style="padding:32px"><h1 style="margin-top:0;font-size:24px">${title}</h1>${content}</td></tr>
  <tr><td style="padding:20px 32px;background:#eef2f7;font-size:12px;color:#64748b">Electronic Hub Support · support@electrohub.example</td></tr>
  </table></td></tr></table></body></html>`;
}

async function sendEmail({ to, subject, title, html }) {
  if (!enabled()) return { skipped: true, reason: 'Email notifications disabled' };
  const mailTransport = transporter();
  if (!mailTransport) return { skipped: true, reason: 'SMTP not configured' };
  const info = await mailTransport.sendMail({
    from: `${process.env.SMTP_FROM_NAME || 'Electronic Hub'} <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
    to,
    subject,
    html: layout(title, html)
  });
  return { messageId: info.messageId };
}

export async function sendWelcomeEmail(user) {
  return sendEmail({
    to: user.email,
    subject: 'Welcome to Electronic Hub',
    title: `Welcome, ${user.name}!`,
    html: '<p>Your Electronic Hub account is ready. Explore premium electronics accessories and track every order.</p>'
  });
}

export async function sendPasswordResetEmail(user, resetUrl) {
  const expiry = Number(process.env.PASSWORD_RESET_TOKEN_EXPIRY_MINUTES || 20);
  return sendEmail({
    to: user.email,
    subject: 'Reset your Electronic Hub password',
    title: 'Password reset requested',
    html: `<p>Use the secure link below within ${expiry} minutes:</p>
      <p><a href="${resetUrl}" style="display:inline-block;padding:12px 18px;border-radius:8px;background:#2563eb;color:#fff;text-decoration:none">Reset password</a></p>
      <p>If you did not request this, you can safely ignore this email.</p>`
  });
}

export async function sendOrderEmail(user, order, event) {
  const labels = {
    placed: ['Order placed', 'Your order has been placed successfully.'],
    confirmed: ['Order confirmed', 'Your order is confirmed and being processed.'],
    cancelled: ['Order cancelled', 'Your order has been cancelled. Any applicable refund follows the original payment record.'],
    delivered: ['Order delivered', 'Your order has been delivered successfully.']
  };
  const [title, summary] = labels[event] || ['Order update', 'Your order status has changed.'];
  const orderId = String(order._id).slice(-7).toUpperCase();
  const rows = (order.items || []).map(item =>
    `<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">${item.name}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${item.quantity}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">₹${((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}</td></tr>`
  ).join('');
  return sendEmail({
    to: user.email,
    subject: `Electronic Hub order #${orderId}: ${title}`,
    title: `${title} - #${orderId}`,
    html: `<p>${summary}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
      <tr><th align="left" style="padding:8px;border-bottom:2px solid #d1d5db">Item</th><th align="left" style="padding:8px;border-bottom:2px solid #d1d5db">Qty</th><th align="left" style="padding:8px;border-bottom:2px solid #d1d5db">Amount</th></tr>${rows}</table>
      <p><strong>Order total: ₹${(order.total || 0).toLocaleString('en-IN')}</strong></p>`
  });
}
