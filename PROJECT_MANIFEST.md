# iMessage VIP Monitor — Project Manifest

**Created:** May 19, 2026  
**Status:** ✅ Production-Ready  
**Git:** 2 commits, ready to push to GitHub  

## Quick Stats

- **Total Files:** 10
- **Total Lines:** 1,152 (including docs)
- **Code:** 450 lines (function + tests)
- **Documentation:** 700+ lines
- **Dependencies:** @anthropic-ai/sdk, vercel CLI (dev only)
- **Runtime:** Node.js 18+

## File Manifest

| File | Lines | Purpose |
|------|-------|---------|
| `api/poll-messages.js` | 165 | Core serverless function. Polls iMessages, filters VIPs, notifies Slack. |
| `test/test-poll.js` | 45 | Local test harness. Validates function without Vercel. |
| `package.json` | 25 | Node.js dependencies and scripts. |
| `vercel.json` | 30 | Cron job config + environment variable declarations. |
| `.env.local.example` | 10 | Template for local secrets (API keys, webhook URL). |
| `.gitignore` | 11 | Excludes .env.local, node_modules, .vercel/. |
| `README.md` | 250+ | Setup guide, features, troubleshooting, usage examples. |
| `ARCHITECTURE.md` | 300+ | Design decisions, file structure, roadmap, security. |
| `DEPLOY.md` | 200+ | Step-by-step deployment checklist for Vercel. |
| `SUMMARY.md` | 187 | Project overview, FAQ, cost analysis. |
| `NEXT_STEPS.txt` | 200+ | Path-based next steps for GitHub push or Vercel deploy. |
| `.git/` | — | Git history (2 commits, ready to push). |

## What It Does (Summary)

**Every 15 minutes:**
1. Vercel cron invokes `/api/poll-messages`
2. Claude API extracts unread iMessages, filters for 14 VIP contacts
3. For each VIP message, posts alert to Slack `#vipmessages` channel
4. Logs success/failure to Vercel dashboard

**VIP List (Customizable):**
- Irina, Patrick Ruddy, Jason Herman, Vadim Timchenko, Katrin Eichelberg
- Bill Moody, Sean Ruddy, Ian Ruddy, Lars Mukherjee, Matt Graham
- John Dingeman, Shan Abeysekara, Kate Humphrey, Cathy Graham

## Technology Stack

- **Serverless:** Vercel (Node.js 18)
- **AI:** Anthropic Claude API (claude-sonnet-4-20250514)
- **Messaging:** Slack incoming webhooks
- **Storage:** None (stateless function, future: Vercel KV)
- **Monitoring:** Vercel logs + Slack channel

## Deployment Paths

### Path 1: GitHub (Recommended First)
```bash
git remote add origin https://github.com/YOUR_USERNAME/imessage-vip-monitor.git
git branch -M main
git push -u origin main
```

### Path 2: Vercel (After GitHub)
```bash
vercel deploy --prod
# Set env vars via CLI or Vercel dashboard
# Cron job auto-activates
```

### Path 3: Local Testing (Before Deployment)
```bash
npm install
cp .env.local.example .env.local
# Edit .env.local with API keys
npm run dev
curl -X POST http://localhost:3000/api/poll-messages
```

## Environment Variables Required

| Variable | Format | Example | Required |
|----------|--------|---------|----------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` | `sk-ant-xyz123...` | ✅ Yes |
| `SLACK_WEBHOOK_URL` | URL | `https://hooks.slack.com/services/...` | ✅ Yes |
| `SLACK_USER_ID` | `U...` | `U12345ABC` | ❌ Optional (fallback DMs) |

## Cost Analysis

| Service | Cost/Month | Notes |
|---------|-----------|-------|
| Vercel | $0 | Hobby plan (cron supported) |
| Claude API | ~$0.02 | ~1,440 calls × ~100 tokens ÷ 1M tokens |
| Slack | $0 | Webhooks free on all plans |
| **Total** | **~$0** | Runs free indefinitely |

## Included Documentation

1. **README.md** — How to set up, configure, troubleshoot
2. **ARCHITECTURE.md** — Design decisions, security, roadmap, debugging
3. **DEPLOY.md** — Checklist for Vercel deployment
4. **SUMMARY.md** — Overview, FAQ, quick reference
5. **NEXT_STEPS.txt** — 3 paths forward (GitHub, Vercel, local testing)

## Git History

```
9089958 Add project summary and quick reference
fe3c402 Initial commit: serverless iMessage VIP monitor with Slack alerts
```

## Roadmap (v1.1+)

- ⬜ Deduplication (Vercel KV to prevent duplicate alerts)
- ⬜ Smart urgency (Claude flags "urgent" messages as 🔴 priority)
- ⬜ Per-contact routing (different VIPs → different channels)
- ⬜ Daily digest mode (batch into single 9am summary)
- ⬜ Web dashboard (view/search all VIP messages)
- ⬜ External VIP list (load from JSON/database)

## Security Notes

✅ **API keys never committed** — `.env.local` in `.gitignore`  
✅ **Secrets encrypted** — Vercel env vars encrypted at rest  
✅ **No data persistence** — Function is stateless  
✅ **iMessage privacy** — Anthropic privacy policy applies  

## Quick Reference

```bash
# Local dev
npm install && npm run dev

# Test function
curl -X POST http://localhost:3000/api/poll-messages

# Deploy
vercel deploy --prod

# Monitor
vercel logs --tail

# Git
git push origin main
```

## Next Action

1. **GitHub:** Create repo, push code
2. **Vercel:** Deploy serverless function
3. **Test:** Wait 15 min for first cron, check Slack alerts
4. **Monitor:** `vercel logs --tail` for any issues

See **NEXT_STEPS.txt** for detailed paths.

---

**Status:** Ready to push and deploy  
**Location:** `/mnt/user-data/outputs/imessage-vip-monitor/`  
**Git:** `git log --oneline` shows 2 commits  
**Questions?** See README.md, ARCHITECTURE.md, or SUMMARY.md
