# Deployment Checklist

## Pre-Deployment (One-Time Setup)

### 1. Get API Keys & Webhooks
- [ ] **Claude API Key**
  - Go to https://console.anthropic.com/
  - Create API key if needed
  - Copy key (starts with `sk-ant-`)

- [ ] **Slack Incoming Webhook**
  - Go to https://api.slack.com/apps
  - Create new app or select existing
  - Enable Incoming Webhooks
  - Create webhook for `#vipmessages` channel (create if needed)
  - Copy webhook URL (starts with `https://hooks.slack.com/services/`)

- [ ] **Slack User ID** (optional, for fallback DMs)
  - In Slack, right-click your profile → Copy user ID
  - Looks like `U12345ABCDE`

### 2. Local Setup & Testing
- [ ] Clone repository
  ```bash
  git clone https://github.com/justinruddy/imessage-vip-monitor.git
  cd imessage-vip-monitor
  ```

- [ ] Install dependencies
  ```bash
  npm install
  ```

- [ ] Create `.env.local`
  ```bash
  cp .env.local.example .env.local
  ```

- [ ] Fill in `.env.local` with API keys
  ```
  ANTHROPIC_API_KEY=sk-ant-...
  SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
  SLACK_USER_ID=U...  # optional
  ```

- [ ] Test locally
  ```bash
  npm run dev
  ```
  In another terminal:
  ```bash
  curl -X POST http://localhost:3000/api/poll-messages
  ```
  Should return `{ "success": true, ... }`

- [ ] Check Slack
  - Message should appear in `#vipmessages` if you have unread iMessages from VIPs

## Deployment to Vercel

### 3. Create Vercel Project

- [ ] Install Vercel CLI
  ```bash
  npm install -g vercel
  ```

- [ ] Login to Vercel
  ```bash
  vercel login
  ```

- [ ] Deploy
  ```bash
  vercel deploy --prod
  ```

### 4. Set Environment Variables in Vercel

When prompted during deployment, or after via Vercel dashboard:

- [ ] `ANTHROPIC_API_KEY` = `sk-ant-...`
- [ ] `SLACK_WEBHOOK_URL` = `https://hooks.slack.com/services/...`
- [ ] `SLACK_USER_ID` = `U...` (optional)

### 5. Verify Cron Job

- [ ] Open Vercel dashboard
- [ ] Select project
- [ ] Go to **Settings > Cron Jobs**
- [ ] Should show `/api/poll-messages` with schedule `*/15 * * * *`
- [ ] Status should be "Active"

### 6. Monitor First Run

- [ ] Wait up to 15 minutes for first cron execution
- [ ] Check Vercel logs
  ```bash
  vercel logs --tail
  ```
  Look for successful POST to `/api/poll-messages`

- [ ] Check Slack `#vipmessages`
  - First alert should appear after first cron run

## Post-Deployment

### 7. Customization

- [ ] If needed, update VIP list
  - Edit `api/poll-messages.js` → VIP_LIST array
  - Commit and push: `git commit -am "Update VIP list"` && `git push`
  - Vercel auto-deploys on push

- [ ] If needed, adjust polling frequency
  - Edit `vercel.json` → `crons[0].schedule`
  - Examples:
    - Every 5 min: `*/5 * * * *`
    - Every hour: `0 * * * *`
    - Weekdays 9am-5pm: `0 9-17 * * 1-5`

### 8. Ongoing Maintenance

**Weekly:**
- [ ] Check Vercel logs for errors
  ```bash
  vercel logs --tail --since 7d
  ```

**Monthly:**
- [ ] Review Slack `#vipmessages` for false positives
- [ ] Rotate Slack webhook if suspected compromise
  - Slack app > Incoming Webhooks > Delete + Create new
  - Update `SLACK_WEBHOOK_URL` in Vercel env vars

**Quarterly:**
- [ ] Rotate Claude API key (optional, if policy requires)
- [ ] Review VIP list for changes (adds/removes)

## Troubleshooting

### Function not triggering
- Check Vercel plan (Hobby+ required for cron)
- Verify cron schedule in Vercel dashboard
- Manually trigger: `POST https://YOUR_VERCEL_URL/api/poll-messages`

### No Slack alerts
- Test webhook: `curl -X POST $SLACK_WEBHOOK_URL -H 'Content-Type: application/json' -d '{"text":"test"}'`
- Check Vercel logs: `vercel logs --tail`
- Verify env vars: `vercel env list`

### Too many / too few alerts
- Check VIP list in `api/poll-messages.js`
- Claude filters by exact name match
- Test Claude directly: `npm run dev` + send test request

### Duplicate alerts
- Known issue in v1.0; v1.1 adds deduplication with Vercel KV
- Workaround: Increase polling interval (e.g., 30 min instead of 15 min)

## Quick Reference

| Task | Command |
|------|---------|
| Local dev | `npm run dev` |
| Deploy | `vercel deploy --prod` |
| View logs | `vercel logs --tail` |
| List env vars | `vercel env list` |
| Edit env vars | Vercel dashboard > Settings > Environment Variables |
| Commit changes | `git commit -am "msg"` && `git push` |
| Check cron status | Vercel dashboard > Settings > Cron Jobs |

## Support

- **Vercel**: https://vercel.com/docs
- **Claude API**: https://docs.anthropic.com/
- **Slack Webhooks**: https://api.slack.com/messaging/webhooks

---

**Ready to go?** Start at step 1. Questions? Check ARCHITECTURE.md or README.md.
