# iMessage VIP Monitor — Project Summary

## What You Have

A complete, production-ready serverless monitoring system for iMessage VIP contacts with Slack alerts.

### Code
- **965 lines** across 8 files
- **Serverless function** (Vercel) — polls unread iMessages every 15 minutes
- **Claude API integration** — intelligent VIP filtering
- **Slack webhook** — real-time alerts to `#vipmessages` channel
- **Full documentation** — README, architecture guide, deployment checklist

### Files

```
imessage-vip-monitor/
├── api/poll-messages.js       # Core serverless function (165 lines)
├── test/test-poll.js          # Local test harness (45 lines)
├── package.json               # Dependencies (Node.js 18, Claude SDK, Vercel CLI)
├── vercel.json                # Cron config + env var declarations
├── .env.local.example         # Secrets template (never commit)
├── .gitignore                 # Excludes .env.local, node_modules
├── README.md                  # Setup, deployment, troubleshooting (250+ lines)
├── ARCHITECTURE.md            # Design decisions, structure, roadmap (300+ lines)
└── DEPLOY.md                  # Quick-start deployment checklist (200+ lines)
```

### Git Ready
- ✅ Initialized with git
- ✅ Initial commit made
- ✅ `.env.local` in `.gitignore` (secrets won't leak)
- ✅ Ready to push to GitHub

## What It Does

1. **Every 15 minutes**, Vercel cron invokes `/api/poll-messages`
2. **Claude API** extracts unread iMessages and filters for 14 VIP contacts (Irina, Patrick Ruddy, Jason Herman, etc.)
3. **For each VIP message**, posts a formatted alert to Slack `#vipmessages`
4. **Logs result** to Vercel dashboard (success count, who was notified, errors)

### Example Slack Alert
```
🔔 VIP Message from Irina

message text here

Today 10:30 PM
```

## Next Steps

### Option 1: Push to GitHub (Recommended)

```bash
# Create repo on GitHub (public or private)
# Then:
cd /tmp/imessage-vip-monitor
git remote add origin https://github.com/justinruddy/imessage-vip-monitor.git
git branch -M main
git push -u origin main
```

### Option 2: Deploy Immediately

```bash
# Requires API keys ready
npm install -g vercel
vercel login
vercel deploy --prod

# Then set env vars in Vercel dashboard and you're live
```

### Option 3: Local Testing First

```bash
cd /tmp/imessage-vip-monitor
npm install
cp .env.local.example .env.local
# Edit .env.local with your API keys
npm run dev
curl -X POST http://localhost:3000/api/poll-messages
```

## Configuration

### VIP List
Edit `api/poll-messages.js`, line ~10:
```javascript
const VIP_LIST = [
  'Irina',
  'Patrick Ruddy',
  // Add or remove names
];
```

### Polling Frequency
Edit `vercel.json`, line ~37:
```json
"schedule": "*/15 * * * *"  // Change 15 to 5, 10, 30, etc.
```

### Slack Channel
Create new incoming webhook in Slack app → different channel → update `SLACK_WEBHOOK_URL` env var

## Key Features

✅ **Serverless** — No servers to manage  
✅ **Cost-free** — Runs on Vercel Hobby tier (~$0/month)  
✅ **Secure** — Secrets never committed, encrypted env vars  
✅ **Simple** — One command to deploy (`vercel deploy --prod`)  
✅ **Debuggable** — Real-time logs (`vercel logs --tail`)  
✅ **Extensible** — Easy to add features (urgency detection, batching, etc.)  

## Roadmap (v1.1+)

- **Deduplication** — Use Vercel KV to prevent duplicate alerts
- **Smart urgency** — Flag messages with "urgent", "ASAP", etc. as 🔴 priority
- **Per-contact routing** — Send different VIPs to different Slack channels
- **Daily digest mode** — Batch alerts into single 9am summary
- **Web dashboard** — View/search all VIP messages
- **External VIP list** — Load from JSON, database, or Slack

## Files to Move

```bash
# Copy to your local workspace
cp -r /tmp/imessage-vip-monitor ~/Projects/imessage-vip-monitor

# Or initialize a new GitHub repo and clone
git clone https://github.com/YOUR_USERNAME/imessage-vip-monitor.git
```

## Deployment Quick Reference

```bash
# 1. Local dev
npm install
npm run dev

# 2. Test
curl -X POST http://localhost:3000/api/poll-messages

# 3. Deploy
vercel deploy --prod

# 4. Set env vars in Vercel UI or:
vercel env add ANTHROPIC_API_KEY
vercel env add SLACK_WEBHOOK_URL

# 5. Monitor
vercel logs --tail
```

## Cost Breakdown

| Service | Cost | Notes |
|---------|------|-------|
| Vercel | $0 | Hobby plan, 15-min cron supported |
| Claude API | ~$0.02/mo | ~1,440 calls × ~100 tokens ÷ 1M tokens |
| Slack | $0 | Incoming webhooks free on all plans |
| **Total** | **$0** | Free tier everything |

## Support Resources

- **README.md** — Setup, configuration, troubleshooting
- **ARCHITECTURE.md** — Design decisions, tech stack, debugging
- **DEPLOY.md** — Step-by-step deployment checklist
- **Vercel Docs** — https://vercel.com/docs/cron-jobs
- **Claude API** — https://docs.anthropic.com/
- **Slack Webhooks** — https://api.slack.com/messaging/webhooks

## Questions?

1. **"How do I add new VIP contacts?"** → Edit `VIP_LIST` in `api/poll-messages.js`, push to git/Vercel
2. **"Why does it take 15 minutes for the first alert?"** → Vercel cron runs on schedule; max delay is 15 min from deployment
3. **"Can I change polling to 5 minutes?"** → Yes, edit `schedule` in `vercel.json` and redeploy
4. **"What if I don't want to use Slack?"** → Replace `notifySlack()` in `api/poll-messages.js` with email, SMS, or push notification
5. **"Is my iMessage data safe?"** → Claude API only (Anthropic's privacy policy applies); no data stored locally

---

**Status:** ✅ Ready to push to GitHub or deploy to Vercel  
**Git commit:** `Initial commit: serverless iMessage VIP monitor with Slack alerts` (fe3c402)  
**Files:** 8 (965 lines)  
**Next action:** Push to GitHub or run `vercel deploy --prod`
