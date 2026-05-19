#!/usr/bin/env node

/**
 * Local test script for poll-messages function
 * Run: npm test
 */

const https = require('https');
require('dotenv').config({ path: '.env.local' });

const pollFunction = require('../api/poll-messages.js');

async function testPoll() {
  console.log('🧪 Testing iMessage VIP Monitor...\n');

  // Mock Vercel request/response objects
  const mockReq = {
    method: 'POST',
    body: {},
  };

  const mockRes = {
    statusCode: null,
    body: null,
    status: function(code) {
      this.statusCode = code;
      return this;
    },
    json: function(data) {
      this.body = data;
      return data;
    },
  };

  try {
    console.log('📬 Calling /api/poll-messages...');
    const result = await pollFunction(mockReq, mockRes);

    console.log(`\n✅ Response Status: ${mockRes.statusCode}`);
    console.log('Response Body:', JSON.stringify(result, null, 2));

    if (mockRes.statusCode === 200) {
      console.log('\n🎉 Test passed! Function is working.');
      console.log(`Found ${result.vip_count} VIP message(s)`);
      console.log(`Notified Slack for: ${result.notified.join(', ') || 'none'}`);
    } else {
      console.log('\n❌ Test failed!');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Error during test:');
    console.error(error.message);
    console.error('\nChecklist:');
    console.log('✓ Copy .env.local.example to .env.local?');
    console.log('✓ Fill in ANTHROPIC_API_KEY?');
    console.log('✓ Fill in SLACK_WEBHOOK_URL?');
    process.exit(1);
  }
}

testPoll();
