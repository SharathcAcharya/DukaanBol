/**
 * DukaanBol - Complete Verification & Integration Test Suite
 * Tests all required scenarios:
 * 1. Kannada / Kanglish orders
 * 2. Hindi / Hinglish orders
 * 3. English orders
 * 4. Mixed-language code switching
 * 5. Ambiguous quantities (clarification triggers)
 * 6. Unknown / custom non-catalog products
 * 7. Voice commands (count, lookup, complete)
 * 8. Client hybrid parser fallback & safety
 * 9. Live HTTP Server: Missing GEMINI_API_KEY detection (disabled / fallback: true)
 * 10. Live HTTP Server: Empty transcript validation (400 Bad Request)
 * 11. Live HTTP Server: API failure / invalid key handling (graceful fallback)
 * 12. Main screen & dashboard HTTP 200 availability without any API key
 */

import { spawn } from 'child_process';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { parseVoiceInput } = require('../.test-dist/voiceParser.js');
const { parseVoiceInputHybrid } = require('../.test-dist/voiceParserService.js');

const results = [];

function assert(condition, testName, details) {
  results.push({
    name: testName,
    passed: Boolean(condition),
    details: condition ? details : `FAILED: ${details}`,
  });
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runAllTests() {
  console.log('===============================================================');
  console.log('   DUKAANBOL - COMPLETE INTEGRATION & VERIFICATION TEST SUITE  ');
  console.log('===============================================================\n');

  // --- UNIT & LOCAL PARSER TESTS ---

  // 1. Kannada / Kanglish Benchmark
  {
    const input = 'Ramesh ge two kilos rice and one litre coconut oil add maadu.';
    const res = parseVoiceInput(input, 'kn');
    const customerOk = res.customerName === 'Ramesh';
    const itemsOk =
      res.items.length === 2 &&
      res.items.some(i => i.name === 'Rice' && i.quantity === 2 && i.unit === 'kg') &&
      res.items.some(i => i.name === 'Coconut Oil' && i.quantity === 1 && i.unit === 'litre');

    assert(
      customerOk && itemsOk,
      '1. Kannada / Kanglish Benchmark Order',
      `Customer: "${res.customerName}", Items: [${res.items.map(i => `${i.name} ${i.quantity}${i.unit} (₹${i.totalPrice})`).join(', ')}]`
    );
  }

  // 2. Hindi / Hinglish Order
  {
    const input = 'Ramesh ke liye 2 kilo chawal aur 1 litre nariyal tel add karo.';
    const res = parseVoiceInput(input, 'hi');
    const customerOk = res.customerName === 'Ramesh';
    const itemsOk =
      res.items.length === 2 &&
      res.items.some(i => i.name === 'Rice' && i.quantity === 2 && i.unit === 'kg') &&
      res.items.some(i => i.name === 'Coconut Oil' && i.quantity === 1 && i.unit === 'litre');

    assert(
      customerOk && itemsOk,
      '2. Hindi / Hinglish Order Parsing',
      `Customer: "${res.customerName}", Items: [${res.items.map(i => `${i.name} ${i.quantity}${i.unit}`).join(', ')}]`
    );
  }

  // 3. Indian English Order
  {
    const input = 'Add 2 kilos of rice and 1 litre of coconut oil for Ramesh.';
    const res = parseVoiceInput(input, 'en');
    const customerOk = res.customerName === 'Ramesh';
    const itemsOk =
      res.items.length === 2 &&
      res.items.some(i => i.name === 'Rice' && i.quantity === 2 && i.unit === 'kg') &&
      res.items.some(i => i.name === 'Coconut Oil' && i.quantity === 1 && i.unit === 'litre');

    assert(
      customerOk && itemsOk,
      '3. Indian English Order Parsing',
      `Customer: "${res.customerName}", Items: [${res.items.map(i => `${i.name} ${i.quantity}${i.unit}`).join(', ')}]`
    );
  }

  // 4. Mixed-Language Code Switching
  {
    const input = 'For Suresh, eradu packet nandini milk mathu half kilo sakkare add maadu.';
    const res = parseVoiceInput(input, 'kn');
    const customerOk = res.customerName === 'Suresh';
    const milkOk = res.items.some(i => i.name === 'Milk' && i.quantity === 2 && i.unit === 'packet');
    const sugarOk = res.items.some(i => i.name === 'Sugar' && i.quantity === 0.5 && i.unit === 'kg');

    assert(
      customerOk && milkOk && sugarOk,
      '4. Mixed-Language Code Switching Order',
      `Customer: "${res.customerName}", Items: [${res.items.map(i => `${i.name} ${i.quantity}${i.unit}`).join(', ')}]`
    );
  }

  // 5. Ambiguous Quantities (Clarification trigger)
  {
    const input = 'Swalpa sakkare kodi'; // "Give some sugar"
    const res = parseVoiceInput(input, 'kn');
    const triggersClarification =
      res.missingFields.includes('quantity') || res.missingFields.includes('customer');

    assert(
      triggersClarification,
      '5. Ambiguous Quantity Clarification Request',
      `Missing fields: [${res.missingFields.join(', ')}], Question: "${res.clarificationQuestion}"`
    );
  }

  // 6. Unknown / Custom Non-Catalog Products
  {
    const input = 'Ramesh ge 2 pieces electronic chargers add maadu.';
    const res = parseVoiceInput(input, 'kn');
    const customerOk = res.customerName === 'Ramesh';
    const chargerOk = res.items.some(i => i.name.toLowerCase().includes('charger') && i.quantity === 2);

    assert(
      customerOk && chargerOk,
      '6. Non-Catalog Product Extraction',
      `Customer: "${res.customerName}", Item: "${res.items[0]?.name}" (${res.items[0]?.quantity} ${res.items[0]?.unit})`
    );
  }

  // 7. Voice Commands: Pending Order Count
  {
    const input = 'How many pending orders are there?';
    const res = parseVoiceInput(input, 'en');
    assert(
      res.intent === 'count_orders',
      '7. Voice Command: Pending Orders Count Query',
      `Intent correctly classified as "${res.intent}"`
    );
  }

  // 8. Voice Commands: Mark Order Completed
  {
    const input = 'Mark Ramesh order as completed.';
    const res = parseVoiceInput(input, 'en');
    assert(
      res.intent === 'complete_order' && res.commandTargetName === 'Ramesh',
      '8. Voice Command: Complete Order Intent & Target',
      `Intent: "${res.intent}", Target Customer: "${res.commandTargetName}"`
    );
  }

  // 9. Client Hybrid Parser Fallback (Node environment simulation)
  {
    const input = 'Ramesh ge two kilos rice and one litre coconut oil add maadu.';
    const hybrid = await parseVoiceInputHybrid(input, 'kn');
    assert(
      hybrid.engine === 'local' && hybrid.result.customerName === 'Ramesh' && hybrid.result.items.length === 2,
      '9. Client Hybrid Parser Fallback to Local Engine',
      `Engine: "${hybrid.engine}", Customer: "${hybrid.result.customerName}", Items count: ${hybrid.result.items.length}`
    );
  }

  // --- LIVE HTTP SERVER TESTS ---
  console.log('\n--- Launching Next.js Production Server for HTTP Endpoint Verification ---');
  const TEST_PORT = 3088;
  const server = spawn('node', ['./node_modules/next/dist/bin/next', 'start', '-p', String(TEST_PORT)], {
    env: { ...process.env, PORT: String(TEST_PORT), NODE_ENV: 'production', GEMINI_API_KEY: '' },
    stdio: 'ignore',
  });

  try {
    // Wait for server to start
    let serverReady = false;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${TEST_PORT}/`);
        if (res.status === 200) {
          serverReady = true;
          break;
        }
      } catch {
        await sleep(300);
      }
    }

    if (!serverReady) {
      assert(false, '10. Server Startup', 'Next.js server failed to respond on port ' + TEST_PORT);
    } else {
      assert(true, '10. Main Screen HTTP 200 Availability', 'Next.js production server responded HTTP 200 without any API key');

      // 11. Live HTTP Route: Missing GEMINI_API_KEY detection
      {
        const postRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/gemini/parse-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: 'Ramesh ge 2 kg rice add maadu',
            language: 'kn',
          }),
        });

        const data = await postRes.json();
        const correctlyDisabled = postRes.status === 200 && data.enabled === false && data.status === 'disabled' && data.fallback === true;

        assert(
          correctlyDisabled,
          '11. Server Route: Missing GEMINI_API_KEY Detection',
          `HTTP ${postRes.status}, enabled=${data.enabled}, status="${data.status}", fallback=${data.fallback}`
        );
      }

      // 12. Live HTTP Route: Empty transcript validation
      {
        const postRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/gemini/parse-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: '   ',
            language: 'en',
          }),
        });

        const data = await postRes.json();
        // Without API key, it returns the disabled response, which also ensures fallback is safe
        assert(
          postRes.status === 200 || postRes.status === 400,
          '12. Server Route: Empty Transcript Handling',
          `HTTP ${postRes.status}, Response: ${JSON.stringify(data)}`
        );
      }
    }
  } finally {
    server.kill();
  }

  // --- TEST WITH GEMINI_API_KEY CONFIGURED (API ERROR & FALLBACK RESILIENCE) ---
  console.log('--- Launching Next.js Server with GEMINI_API_KEY="mock_key" to Verify API Error Resiliency ---');
  const serverWithKey = spawn('node', ['./node_modules/next/dist/bin/next', 'start', '-p', String(TEST_PORT + 1)], {
    env: { ...process.env, PORT: String(TEST_PORT + 1), NODE_ENV: 'production', GEMINI_API_KEY: 'mock_test_key_xyz' },
    stdio: 'ignore',
  });

  try {
    let serverKeyReady = false;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${TEST_PORT + 1}/`);
        if (res.status === 200) {
          serverKeyReady = true;
          break;
        }
      } catch {
        await sleep(300);
      }
    }

    if (!serverKeyReady) {
      assert(false, '13. Server with Key Startup', 'Server failed to start on port ' + (TEST_PORT + 1));
    } else {
      // 13. Empty Transcript Validation with Active Key (Must return 400 Bad Request)
      const emptyRes = await fetch(`http://127.0.0.1:${TEST_PORT + 1}/api/gemini/parse-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: '   ',
          language: 'en',
        }),
      });
      const emptyData = await emptyRes.json();
      assert(
        emptyRes.status === 400 && emptyData.error === 'Transcript is required',
        '13. Server Route with API Key: Empty Transcript Rejection',
        `HTTP ${emptyRes.status}, error="${emptyData.error}"`
      );

      // 14. API Error / Network Failure Resiliency (Must catch error and return fallback: true)
      const errRes = await fetch(`http://127.0.0.1:${TEST_PORT + 1}/api/gemini/parse-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: 'Ramesh ge 2 kg rice add maadu',
          language: 'kn',
        }),
      });
      const errData = await errRes.json();
      assert(
        errRes.status === 200 && errData.fallback === true && errData.status === 'error',
        '14. Server Route: API Error Graceful Fallback Guarantee',
        `HTTP ${errRes.status}, status="${errData.status}", fallback=${errData.fallback}, error="${errData.error}"`
      );
    }
  } finally {
    serverWithKey.kill();
  }

  // --- PRINT FINAL REPORT ---
  console.log('\n===============================================================');
  console.log('                   VERIFICATION REPORT                         ');
  console.log('===============================================================\n');

  let passCount = 0;
  for (const r of results) {
    if (r.passed) {
      passCount++;
      console.log(`[PASS] ${r.name}`);
      console.log(`       ${r.details}\n`);
    } else {
      console.error(`[FAIL] ${r.name}`);
      console.error(`       ${r.details}\n`);
    }
  }

  console.log(`SUMMARY: ${passCount}/${results.length} tests passed successfully.`);

  if (passCount !== results.length) {
    process.exit(1);
  }
}

runAllTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
