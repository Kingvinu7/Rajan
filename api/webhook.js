const { timingSafeEqual } = require('node:crypto');
const bot = require('../bot');
const { hermesOptions } = require('../hermes');

const hermesEnabled = Boolean(hermesOptions(process.env.HERMES_CHAT_ID));
const secret = Buffer.from(hermesEnabled ? process.env.TELEGRAM_WEBHOOK_SECRET : '');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(200).send('Bot is running.');
    return;
  }

  if (secret.length) {
    const header = req.headers?.['x-telegram-bot-api-secret-token'];
    const supplied = Buffer.from(typeof header === 'string' ? header : '');
    if (supplied.length !== secret.length || !timingSafeEqual(supplied, secret)) {
      res.status(403).send('Forbidden');
      return;
    }
  }

  try {
    await bot.handleUpdate(req.body);
    res.status(200).send('OK');
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(200).send('OK'); // always 200 so Telegram doesn't retry-storm
  }
};
