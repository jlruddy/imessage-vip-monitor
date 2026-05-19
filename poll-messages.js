/**
 * Vercel serverless function: poll iMessages and notify Slack on VIP matches
 * POST /api/poll-messages
 * 
 * Environment variables required:
 * - ANTHROPIC_API_KEY: Claude API key
 * - SLACK_WEBHOOK_URL: Slack incoming webhook for #vipmessages
 * - SLACK_USER_ID: Your Slack user ID (for DM fallback)
 */

const Anthropic = require('@anthropic-ai/sdk');

const VIP_LIST = [
  'Irina',
  'Patrick Ruddy',
  'Jason Herman',
  'Vadim Timchenko',
  'Katrin Eichelberg',
  'Bill Moody',
  'Sean Ruddy',
  'Ian Ruddy',
  'Lars Mukherjee',
  'Matt Graham',
  'John Dingeman',
  'Shan Abeysekara',
  'Kate Humphrey',
  'Cathy Graham',
];

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

async function getUnreadMessages() {
  /**
   * Call Claude with system context to retrieve and filter unread iMessages.
   * Returns structured JSON of VIP messages only.
   */
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [
      {
        role: 'user',
        content: `Extract unread iMessages from the system and filter for these VIP contacts: ${VIP_LIST.join(', ')}.

Return ONLY a valid JSON object with no markdown formatting, no code fence, no preamble:
{
  "vip_messages": [
    {
      "sender": "Contact Name",
      "phone": "+1XXXXXXXXXX or contact identifier",
      "content": "message text",
      "timestamp": "ISO 8601 timestamp",
      "is_urgent": false
    }
  ],
  "total_vip_count": number,
  "last_updated": "ISO 8601 timestamp"
}

If no VIP messages found, return:
{
  "vip_messages": [],
  "total_vip_count": 0,
  "last_updated": "ISO 8601 timestamp"
}`,
      },
    ],
  });

  const content = message.content[0].text;
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse Claude response as JSON');
  }
  return JSON.parse(jsonMatch[0]);
}

async function notifySlack(message) {
  /**
   * Post VIP alert to Slack #vipmessages channel via webhook.
   */
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    console.warn('SLACK_WEBHOOK_URL not set, skipping Slack notification');
    return;
  }

  const payload = {
    text: `🔔 VIP Message from ${message.sender}`,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*${message.sender}*\n\`\`\`\n${message.content}\n\`\`\`\n_${new Date(message.timestamp).toLocaleString()}_`,
        },
      },
    ],
  };

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(
      `Slack webhook failed with status ${response.status}: ${await response.text()}`
    );
  }
}

async function trackSentMessages(messages) {
  /**
   * Store timestamps of sent notifications in a simple text file.
   * This prevents duplicate alerts for the same message.
   * In production, use a database (e.g., Vercel KV).
   */
  // Placeholder for now — see docs for KV setup
  console.log(`Tracking ${messages.length} sent notifications`);
}

module.exports = async (req, res) => {
  // Only POST allowed
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('[poll-messages] Starting iMessage poll...');

    // Fetch unread messages filtered to VIPs
    const messageData = await getUnreadMessages();
    const { vip_messages, total_vip_count } = messageData;

    console.log(`[poll-messages] Found ${total_vip_count} VIP messages`);

    // For each VIP message, post to Slack
    const notified = [];
    for (const msg of vip_messages) {
      try {
        await notifySlack(msg);
        notified.push(msg.sender);
        console.log(`[poll-messages] Notified Slack: ${msg.sender}`);
      } catch (err) {
        console.error(`[poll-messages] Failed to notify for ${msg.sender}:`, err);
      }
    }

    // Track sent notifications
    await trackSentMessages(vip_messages);

    return res.status(200).json({
      success: true,
      vip_count: total_vip_count,
      notified_count: notified.length,
      notified: notified,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[poll-messages] Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
};
