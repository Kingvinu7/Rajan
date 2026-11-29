const { createHash, timingSafeEqual } = require('node:crypto');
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

  if (secret.length && req.headers?.['x-rajan-hermes-config-probe'] === 'v1') {
    const { expectedChatId, expectedKeyHash, expectedBase } = req.body || {};
    const { HERMES_CHAT_ID, HERMES_API_KEY, HERMES_API_BASE_URL } = process.env;
    const clearEscapes = value => value.trim().replace(/\\+$/, '').trim();
    const compare = (value, expected, transform = value => value) => {
      if (transform(value) === expected) return 'exact';
      if (transform(value.trim()) === expected) return 'whitespace';
      if (transform(clearEscapes(value)) === expected) return 'trailing-backslash';
      return 'different';
    };
    const digest = value => createHash('sha256').update(value).digest('hex');
    res.status(200).json({
      chat: compare(HERMES_CHAT_ID, expectedChatId),
      key: compare(HERMES_API_KEY, expectedKeyHash, digest),
      base: compare(HERMES_API_BASE_URL, expectedBase),
    });
    return;
  }

  try {
    await bot.handleUpdate(req.body);
    res.status(200).send('OK');
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(200).send('OK'); // always 200 so Telegram doesn't retry-storm
  }
};
