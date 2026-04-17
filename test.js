#!/usr/bin/env node

/**
 * Test script for WiFi Emulator
 *
 * Sends test commands to the emulator and verifies responses
 */

const net = require("net");

const HOST = process.argv[2] || "localhost";
const PORT = process.argv[3] || 9001;

console.log(`\nTesting WiFi Emulator at ${HOST}:${PORT}...\n`);

const client = new net.Socket();
let testsPassed = 0;
let testsFailed = 0;

// Test sequence
const tests = [
  {
    name: "Signature Query (S)",
    command: "S",
    expectedLength: 32,
  },
  {
    name: "Runtime Data (R)",
    command: "R",
    expectedLength: 39,
  },
  {
    name: "Runtime Data (R) - Second Sample",
    command: "R",
    expectedLength: 39,
  },
];

let currentTest = 0;

client.connect(PORT, HOST, () => {
  console.log(`✓ Connected to emulator\n`);
  runNextTest();
});

client.on("data", (data) => {
  const test = tests[currentTest];

  if (data.length === test.expectedLength) {
    console.log(`✓ ${test.name}: Received ${data.length} bytes`);
    testsPassed++;
  } else {
    console.log(
      `✗ ${test.name}: Expected ${test.expectedLength} bytes, got ${data.length}`,
    );
    testsFailed++;
  }

  currentTest++;

  if (currentTest < tests.length) {
    setTimeout(runNextTest, 100);
  } else {
    finishTests();
  }
});

client.on("error", (error) => {
  console.error(`\n✗ Connection error: ${error.message}`);
  console.error(`\n  Make sure the emulator is running:`);
  console.error(`    npm run emulator\n`);
  process.exit(1);
});

client.on("close", () => {
  console.log("\n✓ Connection closed\n");
});

function runNextTest() {
  const test = tests[currentTest];
  console.log(`\n→ Testing: ${test.name}`);
  client.write(test.command);
}

function finishTests() {
  console.log("\n" + "═".repeat(50));
  console.log(`\nTest Results:`);
  console.log(`  Passed: ${testsPassed}`);
  console.log(`  Failed: ${testsFailed}`);
  console.log(`  Total:  ${tests.length}`);
  console.log("\n" + "═".repeat(50) + "\n");

  client.destroy();
  process.exit(testsFailed > 0 ? 1 : 0);
}
