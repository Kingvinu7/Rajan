# Human Chat Bot

A Telegram bot that talks like a person when @mentioned or replied to. It also handles `/chart` requests.

## 1. Create the bot
1. Message @BotFather on Telegram → `/newbot` → get your `BOT_TOKEN`.
2. Send `/setprivacy` to @BotFather → select your bot → choose **Disable**.
   (This lets it *see* group messages at all — it still only replies when mentioned, that logic is in the code.)

## 2. Get a DeepSeek API key
Create a key in the [DeepSeek API platform](https://platform.deepseek.com/api_keys) and set it as `DEEPSEEK_API_KEY`.

## 3. Test locally first
```
npm install
BOT_TOKEN=xxx DEEPSEEK_API_KEY=xxx node local.js
```
Add the bot to a test group, @mention it, confirm it replies.

## 4. Deploy to Vercel
```
vercel
```
Then in the Vercel dashboard → Project → Settings → Environment Variables, add:
- `BOT_TOKEN`
- `DEEPSEEK_API_KEY`

Redeploy after adding env vars.

## 5. Set the Telegram webhook
Once deployed, point Telegram at your Vercel URL (one-time):
```
curl "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=https://<your-vercel-domain>/api/webhook"
```

Done — add the bot to any group, @mention it or reply to its messages, and it'll respond casually.

## Price charts

- `/chart BTC 4h` or `@RajanBot ETH/USD chart 15m` gets Kraken spot candles.
- Send `/chart` followed by a DexScreener pair URL or GeckoTerminal pool URL to chart that exact pool with GeckoTerminal candles. You can add an interval such as `5m`, `1h`, or `1d`.
- Use `/chart` with a CoinGecko coin URL for CoinGecko’s USD candle chart. Supported coin intervals are `30m`, `4h`, and `4d`. Set `COINGECKO_DEMO_API_KEY` to use a CoinGecko Demo API key when needed.
- Each chart labels the source, interval, and most recent closed candle in UTC. Reply to a chart image to ask Rajan to analyze it.

## Notes
- Chat history is in-memory per chat (last 10 messages) — resets on cold start. Fine for banter; swap in a KV store if you want persistence.
- Tweak the `SYSTEM_PROMPT` in `bot.js` to change personality/tone.

## Hermes with DeepSeek

Rajan can send directly addressed text in one configured group to a dedicated Hermes Agent profile. Hermes uses the DeepSeek API on its own host. The existing Telegram webhook also handles `/hermes skills`, `/hermes ask <question>`, and `/hermes teach <your own note>`. The Hermes profile stores conversations and stages memory or skill writes for owner review. The application sends the member's own text from each new message. A question about a photo continues through the existing image path.

1. Set up the [Hermes API server](https://hermes-agent.nousresearch.com/docs/user-guide/features/api-server) on a persistent host with DeepSeek configured. Limit the profile to the installed skills and tools the group can use. Set memory and skill writes to require review. Use authenticated HTTPS for the connection from Vercel.
2. Generate a Telegram webhook secret with `openssl rand -hex 32`, or reuse the secret already registered for Rajan. With the existing bot token in a private shell variable, register the current webhook URL with the secret. Keep any other existing webhook settings.

   ```sh
   curl --fail-with-body --silent --show-error \
     --request POST "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook" \
     --data-urlencode "url=${TELEGRAM_WEBHOOK_URL}" \
     --data-urlencode "secret_token=${TELEGRAM_WEBHOOK_SECRET}"
   ```

3. Set `TELEGRAM_WEBHOOK_SECRET` to that same value in the Vercel production environment. Also set `HERMES_API_BASE_URL` to the HTTPS URL ending in `/v1`, `HERMES_API_KEY` to the key for that endpoint, and `HERMES_CHAT_ID` to the target group's numeric Bot API ID. Redeploy.
4. In the target group, run `/hermes skills` and then `/hermes ask <question>` to check the connection.

If an ordinary Hermes reply fails, Rajan falls back to the existing DeepSeek integration. Removing `HERMES_API_KEY` and redeploying disables Hermes without changing the Telegram webhook URL.
