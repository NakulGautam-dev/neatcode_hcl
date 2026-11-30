// backend/tests/feature2_unit.test.js
import test from 'node:test';
import assert from 'node:assert';
import { calculateNameSimilarity, compareAttributes, detectDiscrepancies } from '../src/ai/discrepancyEngine.js';
import { ApplicationService } from '../src/services/applicationService.js';
import { DocumentService } from '../src/services/documentService.js';
import { VerificationService } from '../src/services/verificationService.js';

test('1. Fuzzy Name Matching: handles exact, abbreviations, and mismatches', () => {
  // Exact match
  assert.strictEqual(calculateNameSimilarity('Robert Smith', 'Robert Smith'), 1.0);
  
  // Abbreviation / nickname / middle name
  const sim = calculateNameSimilarity('Robert J. Smith', 'Bob Smith');
  assert.ok(sim >= 0.50);

  // Complete mismatch
  const mismatch = calculateNameSimilarity('Alice Wonder', 'Charlie Brown');
  assert.strictEqual(mismatch, 0.0);
});

test('2. Step 3 & 4: Cross-Document Comparison and Discrepancy Detection', () => {
  const applicant = {
    fullName: 'Robert J. Smith',
    dateOfBirth: '1995-05-12',
    annualIncome: 28000,
  };

  const idDoc = {
    fullName: 'Robert J. Smith',
    dateOfBirth: '1995-05-12',
    idNumber: 'SYN-12345',
  };

  const incomeDoc = {
    fullName: 'Robert J. Smith',
    statedIncome: 28000,
    expiryDate: '2028-12-31',
  };

  // Case A: Matching - Auto-approved
  const resultMatching = detectDiscrepancies(applicant, idDoc, incomeDoc);
  assert.strictEqual(resultMatching.recommendation, 'AUTO_APPROVE');
  assert.strictEqual(resultMatching.discrepancies.length, 0);
  assert.ok(resultMatching.riskScore <= 0.20);
  assert.ok(resultMatching.plainLanguageExplanation.includes('verified successfully'));

  // Case B: Expired Income Certificate - Manual Review + Actionable advice
  const expiredIncomeDoc = { ...incomeDoc, expiryDate: '2024-01-01' };
  const resultExpired = detectDiscrepancies(applicant, idDoc, expiredIncomeDoc);
  assert.strictEqual(resultExpired.recommendation, 'MANUAL_REVIEW');
  assert.ok(resultExpired.discrepancies.some(d => d.type === 'EXPIRED_DOCUMENT'));
  assert.ok(resultExpired.plainLanguageExplanation.includes('expired. Please upload a renewed certificate'));

  // Case C: Income inconsistency (> 5% difference)
  const inconsistentIncomeDoc = { ...incomeDoc, statedIncome: 50000 };
  const resultIncome = detectDiscrepancies(applicant, idDoc, inconsistentIncomeDoc);
  assert.strictEqual(resultIncome.recommendation, 'MANUAL_REVIEW');
  assert.ok(resultIncome.discrepancies.some(d => d.type === 'INCOME_INCONSISTENCY'));
});

test('3. End-to-End Service Flow: Intake -> Document Attach -> AI Verification', async () => {
  // Step 1: Submit Application
  const app = await ApplicationService.submitApplication({
    fullName: 'Maria Garcia',
    dateOfBirth: '1993-07-20',
    annualIncome: 27000,
    phone: '+1-555-0988',
    address: '42 Central Blvd',
  });
  assert.ok(app.trackingId.startsWith('APP-'));
  assert.strictEqual(app.status, 'SUBMITTED');

  // Step 2: Attach Documents
  const idDoc = await DocumentService.uploadDocument(app.trackingId, {
    docType: 'ID_PROOF',
    rawText: 'Name: Maria Garcia\nDOB: 1993-07-20\nID: SYN-ID-8822',
  });
  assert.strictEqual(idDoc.document.docType, 'ID_PROOF');

  const incomeDoc = await DocumentService.uploadDocument(app.trackingId, {
    docType: 'INCOME_CERT',
    rawText: 'Name: Maria Garcia\nIncome: $27,000\nExpiry: 2028-12-31',
  });
  assert.strictEqual(incomeDoc.totalDocuments, 2);

  // Step 3: Run AI Verification
  const verification = await VerificationService.verifyApplication(app.trackingId);
  assert.strictEqual(verification.status, 'AUTO_APPROVED');
  assert.strictEqual(verification.aiAssessment.recommendation, 'AUTO_APPROVE');
  assert.strictEqual(verification.aiAssessment.discrepancies.length, 0);
});
