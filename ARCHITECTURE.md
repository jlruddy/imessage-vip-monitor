# Architecture & Implementation Notes

## Overview

**iMessage VIP Monitor** is a serverless polling service that:
1. Runs every 15 minutes on Vercel cron
2. Fetches unread iMessages via Claude API
3. Filters for VIP contacts (14 names, fully customizable)
4. Posts alerts to Slack `#vipmessages` channel

## Design Decisions

### Why Vercel Serverless + Cron?
- **No infrastructure** — No server to manage, scale, or pay for continuously
- **Cost-effective** — Vercel Hobby plan ($0) supports cron; ~720 executions/month with 15-min interval fits free tier
- **Global edge** — Requests routed through Vercel's CDN for low latency
- **Native env vars** — Simple secret management in Vercel UI
- **Integrated logs** — `vercel logs --tail` for real-time debugging

### Why Claude API (not local iMessage parsing)?
- **Simple integration** — No need to run a local daemon or use private iMessage APIs
- **Intelligent filtering** — Claude understands context and can spot VIPs even in threaded conversations
- **Extensible** — Easy to add features (urgency detection, summarization, etc.)
- **No Mac dependency** — Doesn't require running on your Mac 24/7

### Why Slack (not SMS/email)?
- **Instant notifications** — Slack native clients push to phone/desktop
- **Formatted messages** — Rich blocks with sender, content, timestamp
- **Searchable history** — Logs all alerts for review
- **No carrier delays** — Unlike SMS; more reliable than email

## File Structure

```
imessage-vip-monitor/
├── api/
│   └── poll-messages.js          # Vercel serverless function
├── test/
│   └── test-poll.js              # Local test harness
├── .env.local.example            # Template for secrets
├── .gitignore                    # Exclude .env.local, node_modules
├── package.json                  # Dependencies and scripts
├── vercel.json                   # Cron config + env var declarations
└── README.md                     # Setup and deployment guide
```

## Function Flow

```
POST /api/poll-messages
  ├─ Check method (POST only)
  ├─ Call getUnreadMessages()
  │  └─ Call Claude API with system context
  │     └─ Prompt: "Extract unread iMessages, filter for VIPs"
  │        └─ Return structured JSON
  ├─ Parse JSON response
  ├─ For each VIP message:
  │  └─ Call notifySlack()
  │     └─ POST to webhook with formatted block
  ├─ Track sent notifications (future: KV store)
  └─ Return { success, vip_count, notified_count }
```

## Environment Variables

| Variable | Purpose | Where | Example |
|----------|---------|-------|---------|
| `ANTHROPIC_API_KEY` | Claude API auth | `.env.local` + Vercel | `sk-ant-...` |
| `SLACK_WEBHOOK_URL` | Incoming webhook for alerts | `.env.local` + Vercel | `https://hooks.slack.com/...` |
| `SLACK_USER_ID` | Optional DM fallback | `.env.local` + Vercel | `U12345ABC` |

## Deployment Workflow

### Local Development
```bash
cp .env.local.example .env.local
# Edit .env.local with your keys
npm run dev
# Vercel CLI starts local server on http://localhost:3000
# Changes auto-reload
```

### Manual Testing
```bash
curl -X POST http://localhost:3000/api/poll-messages
# Should return { success: true, vip_count: N, ... }
```

### Production Deployment
```bash
vercel deploy --prod
# Vercel asks for env vars if not already set
# Deploys function to edge
# Automatically configures cron job
```

### Verify Cron
```bash
vercel crons list
# Shows /api/poll-messages scheduled for */15 * * * *
```

## Known Limitations & Roadmap

### Current Limitations
1. **No deduplication** — Same message may trigger multiple alerts if polled twice. Solution: Vercel KV store to track message IDs.
2. **No context window** — Claude sees all unread messages but no conversation history. Solution: Cache recent messages in KV.
3. **No urgency detection** — All VIP messages treated equally. Solution: Claude system prompt to flag keywords ("urgent", "asap", "emergency").
4. **Manual VIP list** — Changes require code push. Solution: Load VIP list from external JSON or database.

### Roadmap (v1.1+)
- [ ] **Vercel KV** — Store message IDs and timestamps to prevent duplicate alerts
- [ ] **Smart urgency** — Claude flags high-priority messages with special emoji (🔴 vs 🟡)
- [ ] **Batching mode** — Option to digest all VIP messages into single daily summary
- [ ] **Per-contact routing** — Direct different contacts to different Slack channels
- [ ] **Web dashboard** — Simple UI to view all VIP messages, search, archive
- [ ] **Prompt templating** — External YAML file to customize Claude's extraction logic

## Security Considerations

### What's Exposed?
- ❌ `.env.local` is in `.gitignore` — secrets never committed
- ✅ Vercel environment variables are encrypted at rest
- ✅ Slack webhook URLs are long, random, and rotatable
- ✅ Claude API keys are ephemeral and bound to organization

### What's Private?
- iMessage content is sent to Claude API only (Anthropic's privacy policy applies; see https://www.anthropic.com/privacy)
- Slack messages are posted only to authenticated `#vipmessages` channel
- Function logs are available only to project owner (or team) in Vercel dashboard

### Recommendations
1. **Rotate Slack webhook** every 6 months: Slack app > Incoming Webhooks > Delete + Create new
2. **Use Vercel org** to share deployment with team while keeping env vars secure
3. **Audit logs** — Regularly check `vercel logs --tail` for suspicious activity
4. **Limit Slack channel** — Only invite people who should see VIP alerts

## Testing Strategy

### Unit Tests (Future)
- Mock Claude API responses
- Mock Slack webhook calls
- Test VIP filtering logic
- Test JSON parsing edge cases

### Integration Tests (Local)
```bash
npm test
# Calls real Claude API + real Slack webhook
# Requires valid .env.local
```

### Load Testing (Production)
- Vercel cron is synchronous, so no concurrency issues
- With 15-min interval: ~2,880 invocations/month (well within free tier)
- Each function execution should complete in <5 seconds

## Cost Analysis

| Item | Cost | Notes |
|------|------|-------|
| Vercel (Hobby) | $0 | Free tier covers 15-min cron |
| Claude API | ~$0.02/month | ~1,440 API calls/month × ~100 tokens ÷ 1M tokens |
| Slack | Depends on plan | Incoming webhooks free on all plans |
| **Total** | **~$0** | Free to start, <$1/month at scale |

## Debugging Tips

### Check if cron is running
```bash
vercel logs --tail --follow
# Filter for POST /api/poll-messages
```

### Test webhook manually
```bash
curl -X POST $SLACK_WEBHOOK_URL \
  -H 'Content-Type: application/json' \
  -d '{"text":"Manual test"}'
```

### Inspect Claude response
Edit `api/poll-messages.js`, add before return:
```javascript
console.log('[DEBUG] Full Claude response:', messageData);
```

Then check logs:
```bash
vercel logs --tail
# Grep for [DEBUG]
```

### Verify env vars in production
```bash
vercel env list
# Shows all environment variables set in project
```

## References

- **Vercel Docs**: https://vercel.com/docs/cron-jobs
- **Claude API**: https://docs.anthropic.com/
- **Slack Webhooks**: https://api.slack.com/messaging/webhooks
