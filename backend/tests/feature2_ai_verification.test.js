// backend/tests/feature2_ai_verification.test.js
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

test('1. Feature 2: Document Upload - Can attach ID_PROOF and INCOME_CERT to an application', async () => {
  // Step A: Create application
  const appRes = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Sarah Connor',
      dateOfBirth: '1992-04-18',
      annualIncome: 26000,
      phone: '+1-555-0881',
      address: '77 Sky Lane, Tech City',
    }),
  });
  const appData = await appRes.json();
  const trackingId = appData.data.trackingId;

  // Step B: Upload ID document
  const idUploadRes = await fetch(`${baseUrl}/api/v1/applications/${trackingId}/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      docType: 'ID_PROOF',
      rawText: 'Name: Sarah Connor\nDOB: 1992-04-18\nID: SYN-ID-4421',
    }),
  });
  const idUploadJson = await idUploadRes.json();
  assert.strictEqual(idUploadRes.status, 201);
  assert.strictEqual(idUploadJson.data.document.docType, 'ID_PROOF');

  // Step C: Upload Income document
  const incomeUploadRes = await fetch(`${baseUrl}/api/v1/applications/${trackingId}/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      docType: 'INCOME_CERT',
      rawText: 'Name: Sarah Connor\nIncome: $26,000\nExpiry: 2028-12-31',
    }),
  });
  const incomeUploadJson = await incomeUploadRes.json();
  assert.strictEqual(incomeUploadRes.status, 201);
  assert.strictEqual(incomeUploadJson.data.totalDocuments, 2);
});

test('2. Feature 2: AI Verification Happy Path - Matching documents result in AUTO_APPROVED status', async () => {
  // Create matching application
  const appRes = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'John Miller',
      dateOfBirth: '1994-09-22',
      annualIncome: 24000,
      phone: '+1-555-0321',
      address: '100 Oak St, Lakeview',
    }),
  });
  const appData = await appRes.json();
  const trackingId = appData.data.trackingId;

  // Execute verification with matching synthetic data
  const verifyRes = await fetch(`${baseUrl}/api/v1/applications/${trackingId}/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      syntheticOverrides: {
        idDoc: {
          fullName: 'John Miller',
          dateOfBirth: '1994-09-22',
          idNumber: 'SYN-8871',
        },
        incomeDoc: {
          fullName: 'John Miller',
          statedIncome: 24000,
          expiryDate: '2028-05-15',
        },
      },
    }),
  });

  const verifyJson = await verifyRes.json();
  assert.strictEqual(verifyRes.status, 200);
  assert.strictEqual(verifyJson.data.status, 'AUTO_APPROVED');
  assert.strictEqual(verifyJson.data.aiAssessment.recommendation, 'AUTO_APPROVE');
  assert.strictEqual(verifyJson.data.aiAssessment.discrepancies.length, 0);
  assert.ok(verifyJson.data.aiAssessment.riskScore <= 0.20);
  assert.ok(verifyJson.data.aiAssessment.plainLanguageExplanation.includes('verified successfully'));
});

test('3. Feature 2: AI Verification Discrepancy - Name mismatch triggers PENDING_OFFICER_REVIEW', async () => {
  const appRes = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Emily Rose',
      dateOfBirth: '1990-11-05',
      annualIncome: 22000,
      phone: '+1-555-0994',
      address: '50 Maple Ave, Riverdale',
    }),
  });
  const appData = await appRes.json();
  const trackingId = appData.data.trackingId;

  // Verify with mismatched name on ID
  const verifyRes = await fetch(`${baseUrl}/api/v1/applications/${trackingId}/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      syntheticOverrides: {
        idDoc: {
          fullName: 'Alexander Hamilton', // Complete mismatch
          dateOfBirth: '1990-11-05',
        },
        incomeDoc: {
          fullName: 'Emily Rose',
          statedIncome: 22000,
          expiryDate: '2028-05-15',
        },
      },
    }),
  });

  const verifyJson = await verifyRes.json();
  assert.strictEqual(verifyRes.status, 200);
  assert.strictEqual(verifyJson.data.status, 'PENDING_OFFICER_REVIEW');
  assert.strictEqual(verifyJson.data.aiAssessment.recommendation, 'MANUAL_REVIEW');
  assert.ok(verifyJson.data.aiAssessment.riskScore >= 0.40);
  assert.strictEqual(verifyJson.data.aiAssessment.discrepancies[0].type, 'NAME_MISMATCH');
  assert.strictEqual(verifyJson.data.aiAssessment.discrepancies[0].severity, 'HIGH');
  assert.ok(verifyJson.data.aiAssessment.plainLanguageExplanation.includes('does not match'));
});

test('4. Feature 2: AI Verification Discrepancy - Expired income cert generates actionable advice', async () => {
  const appRes = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'David Brown',
      dateOfBirth: '1988-03-14',
      annualIncome: 30000,
      phone: '+1-555-0612',
      address: '12 Harbor Blvd, Seaport',
    }),
  });
  const appData = await appRes.json();
  const trackingId = appData.data.trackingId;

  // Expired certificate
  const verifyRes = await fetch(`${baseUrl}/api/v1/applications/${trackingId}/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      syntheticOverrides: {
        idDoc: {
          fullName: 'David Brown',
          dateOfBirth: '1988-03-14',
        },
        incomeDoc: {
          fullName: 'David Brown',
          statedIncome: 30000,
          expiryDate: '2024-01-01', // Expired
        },
      },
    }),
  });

  const verifyJson = await verifyRes.json();
  assert.strictEqual(verifyRes.status, 200);
  assert.strictEqual(verifyJson.data.status, 'PENDING_OFFICER_REVIEW');
  assert.ok(verifyJson.data.aiAssessment.discrepancies.some(d => d.type === 'EXPIRED_DOCUMENT'));
  assert.ok(verifyJson.data.aiAssessment.plainLanguageExplanation.includes('expired. Please upload a renewed certificate'));
});

test('5. Feature 2: Guardrail - Rejects document verification if statutory check previously failed', async () => {
  // Create an underage application (statutory rejection)
  const appRes = await fetch(`${baseUrl}/api/v1/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Underage Kid',
      dateOfBirth: '2012-01-01',
      annualIncome: 5000,
      phone: '+1-555-0100',
      address: '1 Minor Way, Smallville',
    }),
  });
  const appData = await appRes.json();
  const trackingId = appData.data.trackingId;
  assert.strictEqual(appData.data.status, 'STATUTORY_REJECTED');

  // Attempt to verify documents on a statically rejected app
  const verifyRes = await fetch(`${baseUrl}/api/v1/applications/${trackingId}/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });

  assert.strictEqual(verifyRes.status, 400);
  const verifyJson = await verifyRes.json();
  assert.ok(verifyJson.error.message.includes('failed statutory eligibility criteria'));
});
