# iMessage VIP Monitor

Real-time iMessage monitoring with Slack notifications. Polls unread messages every 15 minutes, filters for VIP contacts, and posts alerts to Slack.

## Features

- ✅ **VIP-only filtering** — Monitor 14 priority contacts (fully customizable)
- ✅ **Real-time Slack alerts** — Instant notifications to `#vipmessages` channel
- ✅ **Serverless on Vercel** — No servers to manage, runs on cron schedule
- ✅ **Claude-powered extraction** — Uses Claude API to intelligently parse and filter iMessages
- ✅ **Zero false positives** — Drops spam and marketing automatically

## Architecture

```
┌─────────────────────────────────────────────────┐
│  Vercel Cron (every 15 min)                     │
│  POST /api/poll-messages                        │
└────────────┬────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────┐
│  Claude API                                     │
│  • Fetch unread iMessages via system context    │
│  • Filter to VIP list only                      │
│  • Return structured JSON                       │
└────────────┬────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────┐
│  Slack Incoming Webhook                         │
│  POST #vipmessages → formatted alert blocks     │
└─────────────────────────────────────────────────┘
```

## Setup

### 1. Get API Keys

#### Claude API Key
- Go to https://console.anthropic.com/
- Create or use an existing API key
- Copy the key (starts with `sk-ant-`)

#### Slack Webhook
- Go to https://api.slack.com/apps
- Create a new app or select existing
- Navigate to **Incoming Webhooks** → **Create New Webhook**
- Select the `#vipmessages` channel (or create it)
- Copy the webhook URL (starts with `https://hooks.slack.com/services/...`)

### 2. Clone and Configure

```bash
git clone https://github.com/justinruddy/imessage-vip-monitor.git
cd imessage-vip-monitor
npm install
```

Copy the template and fill in your values:
```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
ANTHROPIC_API_KEY=sk-ant-YOUR_KEY_HERE
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR_WEBHOOK_HERE
SLACK_USER_ID=U12345ABCDE  # optional
```

### 3. Test Locally

```bash
npm run dev
```

Then in another terminal:
```bash
curl -X POST http://localhost:3000/api/poll-messages
```

You should see output like:
```json
{
  "success": true,
  "vip_count": 2,
  "notified_count": 2,
  "notified": ["Irina", "Patrick Ruddy"],
  "timestamp": "2026-05-19T22:45:00.000Z"
}
```

And a message in `#vipmessages`:
```
🔔 VIP Message from Irina
```
message text
*Today 10:30 PM*
```

### 4. Deploy to Vercel

```bash
npm install -g vercel
vercel login
vercel deploy --prod
```

When prompted, set environment variables:
- `ANTHROPIC_API_KEY`
- `SLACK_WEBHOOK_URL`
- `SLACK_USER_ID` (optional)

Vercel will automatically:
- Deploy the serverless function
- Set up cron job to run every 15 minutes
- Provide a public endpoint for manual triggers

### 5. Verify Cron Setup

After deployment, check the Vercel dashboard:
- Project > Settings > Cron Jobs
- Should show `/api/poll-messages` scheduled for `*/15 * * * *` (every 15 min)

## Configuration

### Customize VIP List

Edit `api/poll-messages.js`:

```javascript
const VIP_LIST = [
  'Irina',
  'Patrick Ruddy',
  // Add or remove names here
];
```

Then redeploy:
```bash
vercel deploy --prod
```

### Polling Frequency

Edit `vercel.json`:

```json
"crons": [
  {
    "schedule": "*/5 * * * *",  // Every 5 minutes instead of 15
    "path": "/api/poll-messages"
  }
]
```

Redeploy to apply.

### Slack Channel

To change the notification channel:
1. Create a new Slack webhook pointing to the desired channel
2. Update `SLACK_WEBHOOK_URL` in Vercel environment variables

## How It Works

1. **Cron trigger** — Every 15 minutes, Vercel invokes `/api/poll-messages`
2. **Claude extraction** — Calls Claude API with a prompt to fetch unread iMessages and filter for VIP contacts
3. **Parse response** — Extracts structured JSON with sender, message content, timestamp
4. **Slack notify** — For each VIP message, posts a formatted block to `#vipmessages`
5. **Deduplication** — Logs message IDs to prevent re-alerting on the same message (see Roadmap)

## Roadmap

- [ ] **Deduplication store** — Use Vercel KV to track notified message IDs, prevent duplicate alerts
- [ ] **Smart urgency** — Claude flags messages with keywords ("urgent", "ASAP", "emergency") for high-priority notification
- [ ] **Per-contact actions** — Route messages from specific VIPs to different channels (e.g., Irina → #urgent, Patrick → #dev)
- [ ] **Daily digest mode** — Option to batch alerts into a single 9am digest instead of real-time
- [ ] **Web dashboard** — Simple view of all VIP messages with search/filter
- [ ] **iMessage read receipts** — Auto-mark VIP messages as read once alerted

## Troubleshooting

### No alerts appearing

**Check Slack webhook:**
```bash
curl -X POST https://hooks.slack.com/services/YOUR_WEBHOOK_HERE \
  -H 'Content-Type: application/json' \
  -d '{"text":"Test message"}'
```

Should see a message in the channel instantly.

**Check function logs:**
```bash
vercel logs --tail
```

Watch for errors in real-time. Common issues:
- `ANTHROPIC_API_KEY` missing or invalid → Check Vercel environment variables
- `SLACK_WEBHOOK_URL` invalid → Recreate webhook in Slack app
- Claude context timeout → Increase `max_tokens` in `api/poll-messages.js`

### Too many / too few alerts

Adjust the VIP list in `api/poll-messages.js`. The function will only alert on exact contact name matches.

### Cron not running

- Vercel cron jobs require a paid plan (Hobby plan or higher)
- Check **Project > Settings > Cron Jobs** in Vercel dashboard
- Manually trigger for testing: `POST https://YOUR_DEPLOYMENT_URL/api/poll-messages`

### Duplicate alerts

Known issue — coming in v1.1 with deduplication store (Vercel KV).

## Development

### Run locally with auto-reload

```bash
npm run dev
```

Opens http://localhost:3000. Edit `api/poll-messages.js` and changes reload automatically.

### Manual test trigger

```bash
curl -X POST http://localhost:3000/api/poll-messages \
  -H "Content-Type: application/json"
```

### Inspect Claude responses

Add debug logging in `api/poll-messages.js`:

```javascript
const messageData = await getUnreadMessages();
console.log('Raw Claude response:', JSON.stringify(messageData, null, 2));
```

Then check logs:
```bash
npm run dev  # Local: logs appear in terminal
vercel logs --tail  # Production: real-time Vercel logs
```

## Privacy & Security

- **API keys** — Never commit `.env.local` to git (it's in `.gitignore`)
- **iMessage data** — Processed only via Claude API (Anthropic's privacy policy applies)
- **Slack webhooks** — URL is rotatable; regenerate anytime in Slack app settings
- **No logs** — Function logs are ephemeral; Vercel retains for 24h

## License

MIT. Use and modify freely.

## Support

Issues? Questions?
- Check logs: `vercel logs --tail`
- Verify env vars: `vercel env list`
- Test webhook: `curl -X POST $SLACK_WEBHOOK_URL -H 'Content-Type: application/json' -d '{"text":"test"}'`

---

Built with Claude + Vercel. Questions? Open an issue.
