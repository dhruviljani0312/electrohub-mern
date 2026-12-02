const enabled = () => process.env.SMS_NOTIFICATIONS_ENABLED === 'true';

export async function sendSms(to, message) {
  if (!enabled()) return { skipped: true, reason: 'SMS notifications disabled' };
  if (!to || !process.env.SMS_ACCOUNT_SID || !process.env.SMS_AUTH_TOKEN || !process.env.SMS_FROM_NUMBER)
    return { skipped: true, reason: 'SMS provider or verified recipient unavailable' };

  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(process.env.SMS_ACCOUNT_SID)}/Messages.json`;
  const body = new URLSearchParams({ To: to, From: process.env.SMS_FROM_NUMBER, Body: message });
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.SMS_ACCOUNT_SID}:${process.env.SMS_AUTH_TOKEN}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'SMS provider request failed');
  return { messageId: data.sid };
}
