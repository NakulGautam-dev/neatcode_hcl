// backend/tests/feature3_officer_unit.test.js
import test from 'node:test';
import assert from 'node:assert';
import { ApplicationService } from '../src/services/applicationService.js';
import { DocumentService } from '../src/services/documentService.js';
import { VerificationService } from '../src/services/verificationService.js';
import { OfficerService } from '../src/services/officerService.js';

test('1. Feature 3: Officer Triage Queue - retrieves and sorts flagged applications', async () => {
  // Create an application with minor name variation
  const app = await ApplicationService.submitApplication({
    fullName: 'Robert J. Smith',
    dateOfBirth: '1990-05-12',
    annualIncome: 25000,
    phone: '+1-555-0199',
    address: '100 Main St',
  });

  // Attach documents with income discrepancy (> 5% difference)
  await DocumentService.uploadDocument(app.trackingId, {
    docType: 'ID_PROOF',
    rawText: 'Name: Robert J. Smith\nDOB: 1990-05-12\nID: SYN-9901',
  });
  await DocumentService.uploadDocument(app.trackingId, {
    docType: 'INCOME_CERT',
    rawText: 'Name: Robert J. Smith\nIncome: $45,000\nExpiry: 2028-12-31',
  });

  // Run AI Verification (will flag income discrepancy)
  await VerificationService.verifyApplication(app.trackingId, {
    idDoc: { fullName: 'Robert J. Smith', dateOfBirth: '1990-05-12' },
    incomeDoc: { fullName: 'Robert J. Smith', statedIncome: 45000, expiryDate: '2028-12-31' },
  });

  // Fetch triage queue
  const queue = await OfficerService.getTriageQueue();
  assert.ok(queue.total >= 1);
  const found = queue.applications.find((a) => a.trackingId === app.trackingId);
  assert.ok(found);
  assert.strictEqual(found.status, 'PENDING_OFFICER_REVIEW');
  assert.ok(found.riskScore !== null);
  assert.strictEqual(found.applicantName, 'Robert J. Smith');
});

test('2. Feature 3: Deep Review Package - inspection details contain AI briefing and discrepancies', async () => {
  const app = await ApplicationService.submitApplication({
    fullName: 'Clara Oswald',
    dateOfBirth: '1989-11-23',
    annualIncome: 21000,
    phone: '+1-555-0442',
    address: '88 Tardis Way',
  });

  await VerificationService.verifyApplication(app.trackingId, {
    idDoc: { fullName: 'Clara Oswald', dateOfBirth: '1989-11-23' },
    incomeDoc: { fullName: 'Clara Oswald', statedIncome: 21000, expiryDate: '2024-01-01' }, // Expired
  });

  const detail = await OfficerService.getApplicationDetail(app.trackingId);
  assert.strictEqual(detail.trackingId, app.trackingId);
  assert.strictEqual(detail.status, 'PENDING_OFFICER_REVIEW');
  assert.ok(detail.aiAssessment.discrepancies.length > 0);
  assert.ok(detail.aiAssessment.officerBriefing.includes('Clara Oswald'));
  assert.strictEqual(detail.officerReview, null); // Not yet reviewed
});

test('3. Feature 3: Officer Approval - transitions status to OFFICER_APPROVED with mandatory remarks', async () => {
  const app = await ApplicationService.submitApplication({
    fullName: 'James T. Kirk',
    dateOfBirth: '1985-03-22',
    annualIncome: 30000,
    phone: '+1-555-1701',
    address: 'Starbase 1',
  });

  await VerificationService.verifyApplication(app.trackingId, {
    idDoc: { fullName: 'Jim Kirk', dateOfBirth: '1985-03-22' },
    incomeDoc: { fullName: 'James Kirk', statedIncome: 30000, expiryDate: '2028-01-01' },
  });

  // Officer submits approval decision with remarks
  const decisionResult = await OfficerService.submitDecision(app.trackingId, {
    decision: 'OFFICER_APPROVED',
    remarks: 'Identity confirmed via departmental reference database. Minor nickname approved.',
    officerName: 'Senior Officer Spock',
  });

  assert.strictEqual(decisionResult.newStatus, 'OFFICER_APPROVED');
  assert.strictEqual(decisionResult.officerReview.decision, 'OFFICER_APPROVED');
  assert.strictEqual(decisionResult.officerReview.reviewedBy, 'Senior Officer Spock');
  assert.ok(decisionResult.officerReview.remarks.includes('Identity confirmed'));

  // Verify persistence
  const updated = await OfficerService.getApplicationDetail(app.trackingId);
  assert.strictEqual(updated.status, 'OFFICER_APPROVED');
  assert.strictEqual(updated.officerReview.decision, 'OFFICER_APPROVED');
});

test('4. Feature 3: Officer Rejection - transitions status to OFFICER_REJECTED with audit notes', async () => {
  const app = await ApplicationService.submitApplication({
    fullName: 'Suspicious Applicant',
    dateOfBirth: '1992-06-18',
    annualIncome: 18000,
    phone: '+1-555-0999',
    address: '9 Unknown Rd',
  });

  await VerificationService.verifyApplication(app.trackingId, {
    idDoc: { fullName: 'Completely Different Name', dateOfBirth: '1992-06-18' },
    incomeDoc: { fullName: 'Another Name', statedIncome: 18000, expiryDate: '2028-01-01' },
  });

  // Officer rejects
  const decisionResult = await OfficerService.submitDecision(app.trackingId, {
    decision: 'OFFICER_REJECTED',
    remarks: 'Gross identity mismatch between application and National ID card. Potential fraudulent claim.',
    officerName: 'Officer Vance',
  });

  assert.strictEqual(decisionResult.newStatus, 'OFFICER_REJECTED');
  assert.strictEqual(decisionResult.officerReview.decision, 'OFFICER_REJECTED');

  const updated = await OfficerService.getApplicationDetail(app.trackingId);
  assert.strictEqual(updated.status, 'OFFICER_REJECTED');
});

test('5. Feature 3: Guardrail - Officer CANNOT override statutory ineligibility', async () => {
  // Create an underage application
  const underageApp = await ApplicationService.submitApplication({
    fullName: 'Underage Youth',
    dateOfBirth: '2012-01-01',
    annualIncome: 5000,
    phone: '+1-555-0001',
    address: '1 Kid St',
  });
  assert.strictEqual(underageApp.statutoryAssessment.passed, false);

  // Attempt to approve legally ineligible applicant
  await assert.rejects(
    async () => {
      await OfficerService.submitDecision(underageApp.trackingId, {
        decision: 'OFFICER_APPROVED',
        remarks: 'Trying to approve underage applicant anyway',
        officerName: 'Corrupt Officer',
      });
    },
    (err) => {
      assert.strictEqual(err.statusCode, 422);
      assert.ok(err.message.includes('Statutory Violation: An officer cannot override statutory law'));
      return true;
    }
  );
});

test('6. Feature 3: Guardrail - Final decisions are immutable (no re-deciding closed applications)', async () => {
  const app = await ApplicationService.submitApplication({
    fullName: 'Bruce Wayne',
    dateOfBirth: '1985-02-19',
    annualIncome: 20000,
    phone: '+1-555-0012',
    address: '1007 Mountain Dr',
  });

  // First decision: Approved
  await OfficerService.submitDecision(app.trackingId, {
    decision: 'OFFICER_APPROVED',
    remarks: 'Approved initially',
    officerName: 'Officer Gordon',
  });

  // Attempting second decision on the same finalized application must fail
  await assert.rejects(
    async () => {
      await OfficerService.submitDecision(app.trackingId, {
        decision: 'OFFICER_REJECTED',
        remarks: 'Trying to change mind to reject',
        officerName: 'Officer Gordon',
      });
    },
    (err) => {
      assert.strictEqual(err.statusCode, 409);
      assert.ok(err.message.includes('already finalized'));
      return true;
    }
  );
});
