// backend/tests/feature1_verification.test.js
import test from 'node:test';
import assert from 'node:assert';
import app from '../src/app.js';

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => {
    server.close(resolve);
  });
});

test('1. Health Check Endpoint returns 200 and HEALTHY', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const json = await response.json();

  assert.strictEqual(response.status, 200);
  assert.strictEqual(json.success, true);
  assert.strictEqual(json.data.status, 'HEALTHY');
});

test('2. Feature 1: Happy Path - Eligible citizen application passes statutory pre-check', async () => {
  const payload = {
    fullName: 'Robert J. Smith',
    dateOfBirth: '1995-05-12',
    annualIncome: 28000,
    phone: '+1-555-0199',
    address: '123 Civic Ave, Springfield',
  };

  const response = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const json = await response.json();

  assert.strictEqual(response.status, 201);
  assert.strictEqual(json.success, true);
  assert.ok(json.data.trackingId.startsWith('APP-'));
  assert.strictEqual(json.data.status, 'SUBMITTED');
  assert.strictEqual(json.data.statutoryAssessment.passed, true);
  assert.strictEqual(json.data.statutoryAssessment.status, 'PASSED');
  assert.strictEqual(json.data.applicant.fullName, 'Robert J. Smith');
  assert.strictEqual(json.data.applicant.annualIncome, 28000);
});

test('3. Feature 1: Out-of-Path Edge Case - Underage applicant is deterministically rejected', async () => {
  const payload = {
    fullName: 'Junior Citizen',
    dateOfBirth: '2010-06-15', // Age < 18
    annualIncome: 12000,
    phone: '+1-555-0288',
    address: '456 Youth St, Metro City',
  };

  const response = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const json = await response.json();

  assert.strictEqual(response.status, 200);
  assert.strictEqual(json.success, true);
  assert.strictEqual(json.data.status, 'STATUTORY_REJECTED');
  assert.strictEqual(json.data.statutoryAssessment.passed, false);
  assert.strictEqual(json.data.statutoryAssessment.status, 'STATUTORY_REJECTED');
  assert.ok(json.data.statutoryAssessment.reasons[0].includes('Statutory Ineligibility: Applicant is'));
  assert.ok(json.data.statutoryAssessment.reasons[0].includes('minimum age is 18'));
});

test('4. Feature 1: Out-of-Path Edge Case - Income exceeding ceiling is deterministically rejected', async () => {
  const payload = {
    fullName: 'High Earner Citizen',
    dateOfBirth: '1990-01-20', // Age 36
    annualIncome: 55000, // Exceeds 35,000 statutory limit
    phone: '+1-555-0777',
    address: '789 Wealth Way, Metropolis',
  };

  const response = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const json = await response.json();

  assert.strictEqual(response.status, 200);
  assert.strictEqual(json.success, true);
  assert.strictEqual(json.data.status, 'STATUTORY_REJECTED');
  assert.strictEqual(json.data.statutoryAssessment.passed, false);
  assert.ok(json.data.statutoryAssessment.reasons[0].includes('exceeds the maximum scheme ceiling of $35,000'));
});

test('5. Feature 1: Validation Error - Missing required fields returns 400 with details', async () => {
  const invalidPayload = {
    fullName: 'J', // Too short (< 2 chars)
    // dateOfBirth is missing
    annualIncome: -500, // Negative income invalid
  };

  const response = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(invalidPayload),
  });

  const json = await response.json();

  assert.strictEqual(response.status, 400);
  assert.strictEqual(json.success, false);
  assert.strictEqual(json.error.message, 'Input validation failed');
  assert.ok(Array.isArray(json.error.details));
  assert.ok(json.error.details.length >= 2);
});

test('6. Feature 1: Application Retrieval by Tracking ID', async () => {
  // First create an application
  const createRes = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Alice Johnson',
      dateOfBirth: '1992-08-14',
      annualIncome: 31000,
      phone: '+1-555-0333',
      address: '99 Pine Rd, Greenfield',
    }),
  });
  const createdJson = await createRes.json();
  const trackingId = createdJson.data.trackingId;

  // Retrieve by tracking ID
  const getRes = await fetch(`${baseUrl}/api/v1/applications/${trackingId}`);
  const getJson = await getRes.json();

  assert.strictEqual(getRes.status, 200);
  assert.strictEqual(getJson.success, true);
  assert.strictEqual(getJson.data.trackingId, trackingId);
  assert.strictEqual(getJson.data.applicant.fullName, 'Alice Johnson');
});
