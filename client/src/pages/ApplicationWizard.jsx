// client/src/pages/ApplicationWizard.jsx
import React, { useState } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function ApplicationWizard() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Step 1: Form state
  const [formData, setFormData] = useState({
    fullName: 'Robert J. Smith',
    dateOfBirth: '1995-05-12',
    annualIncome: 28000,
    phone: '+1-555-0199',
    address: '123 Civic Ave, Springfield',
  });

  // Step 2: Created application response
  const [createdApp, setCreatedApp] = useState(null);

  // Step 2: Document preset selection
  const [selectedPreset, setSelectedPreset] = useState('MATCHING');

  // Step 3: Verification results
  const [verificationResult, setVerificationResult] = useState(null);

  // Quick preset loader for quick testing by judges/panel
  const applyPreset = (type) => {
    if (type === 'ELIGIBLE') {
      setFormData({
        fullName: 'Robert J. Smith',
        dateOfBirth: '1995-05-12', // 31 years old
        annualIncome: 28000, // <= 35,000
        phone: '+1-555-0199',
        address: '123 Civic Ave, Springfield',
      });
    } else if (type === 'UNDERAGE') {
      setFormData({
        fullName: 'Junior Citizen',
        dateOfBirth: '2010-06-15', // 16 years old (< 18)
        annualIncome: 12000,
        phone: '+1-555-0288',
        address: '456 Youth St, Metro City',
      });
    } else if (type === 'OVER_INCOME') {
      setFormData({
        fullName: 'High Earner Citizen',
        dateOfBirth: '1990-01-20',
        annualIncome: 55000, // Exceeds 35,000
        phone: '+1-555-0777',
        address: '789 Wealth Way, Metropolis',
      });
    }
  };

  // Submit Step 1: Create Application & Run Deterministic Statutory Checks
  const handleStep1Submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        annualIncome: Number(formData.annualIncome),
      };

      const res = await api.post('/applications', payload);
      setCreatedApp(res.data.data);

      if (res.data.data.status === 'STATUTORY_REJECTED') {
        // Application statically rejected by hard code rules
        setStep(3); // Jump to final result showing rejection
      } else {
        setStep(2); // Proceed to document upload
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  // Submit Step 2: Upload Synthetic Documents & Trigger Gemini AI Verification
  const handleStep2Verify = async () => {
    setLoading(true);
    setError(null);

    try {
      const trackingId = createdApp.trackingId;

      // Prepare synthetic payloads according to chosen preset
      let idDocPayload = {
        fullName: formData.fullName,
        dateOfBirth: formData.dateOfBirth,
        idNumber: 'SYN-ID-9921',
      };

      let incomeDocPayload = {
        fullName: formData.fullName,
        statedIncome: formData.annualIncome,
        expiryDate: '2028-12-31',
      };

      if (selectedPreset === 'NAME_MISMATCH') {
        idDocPayload.fullName = 'Jonathan Davis'; // Mismatched name
      } else if (selectedPreset === 'EXPIRED_CERT') {
        incomeDocPayload.expiryDate = '2024-01-01'; // Expired certificate
      } else if (selectedPreset === 'INCOME_DISCREPANCY') {
        incomeDocPayload.statedIncome = formData.annualIncome + 20000; // Unreported income
      }

      // Attach ID document
      await api.post(`/applications/${trackingId}/documents`, {
        docType: 'ID_PROOF',
        rawText: `National Identity Card\nName: ${idDocPayload.fullName}\nDOB: ${idDocPayload.dateOfBirth}\nID: ${idDocPayload.idNumber}`,
      });

      // Attach Income document
      await api.post(`/applications/${trackingId}/documents`, {
        docType: 'INCOME_CERT',
        rawText: `Government Income Certificate\nName: ${incomeDocPayload.fullName}\nDeclared Annual Income: $${incomeDocPayload.statedIncome}\nExpiry Date: ${incomeDocPayload.expiryDate}`,
      });

      // Trigger AI Verification
      const verifyRes = await api.post(`/applications/${trackingId}/verify`, {
        syntheticOverrides: {
          idDoc: idDocPayload,
          incomeDoc: incomeDocPayload,
        },
      });

      setVerificationResult(verifyRes.data.data);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'AI verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6">
      {/* Header Wizard Steps */}
      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Citizen Welfare Scheme Onboarding
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Apply for state welfare support with real-time statutory screening and intelligent document assistance.
        </p>

        {/* Step Progress Indicators */}
        <div className="flex items-center gap-3 mt-6">
          <div
            className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg ${
              step === 1 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            <span>1</span> Personal Details & Rules
          </div>
          <span className="text-slate-400">→</span>
          <div
            className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg ${
              step === 2 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            <span>2</span> Documents & AI Verification
          </div>
          <span className="text-slate-400">→</span>
          <div
            className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg ${
              step === 3 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            <span>3</span> Outcome & Guidance
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* ============================================================== */}
      {/* STEP 1: PERSONAL & FINANCIAL INTAKE                            */}
      {/* ============================================================== */}
      {step === 1 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
          {/* Quick Preset Buttons for Evaluation Demo */}
          <div className="mb-6 p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl">
            <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider block mb-2">
              ⚡ Panel Demonstration Presets:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset('ELIGIBLE')}
                className="px-3 py-1 bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold shadow-sm"
              >
                ✓ Eligible Citizen (Passes Rules)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('UNDERAGE')}
                className="px-3 py-1 bg-white hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold shadow-sm"
              >
                ✗ Underage Citizen (&lt; 18)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('OVER_INCOME')}
                className="px-3 py-1 bg-white hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-xs font-semibold shadow-sm"
              >
                ✗ Over-Income Citizen (&gt; $35k)
              </button>
            </div>
          </div>

          <form onSubmit={handleStep1Submit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Full Legal Name
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Date of Birth (Statutory Age &ge; 18)
                </label>
                <input
                  type="date"
                  required
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Annual Household Income (Ceiling &le; $35,000)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-sm">$</span>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.annualIncome}
                    onChange={(e) => setFormData({ ...formData, annualIncome: e.target.value })}
                    className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Residential Address
                </label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-md transition-all flex items-center gap-2"
              >
                {loading ? 'Evaluating Rules...' : 'Submit & Check Statutory Eligibility →'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================== */}
      {/* STEP 2: DOCUMENT UPLOAD & AI VERIFICATION                      */}
      {/* ============================================================== */}
      {step === 2 && createdApp && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Application Tracking ID</span>
              <p className="text-xl font-black text-indigo-600 font-mono">{createdApp.trackingId}</p>
            </div>
            <StatusBadge status={createdApp.status} />
          </div>

          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
            <h3 className="text-sm font-bold text-emerald-800 flex items-center gap-2">
              <span>✓</span> Statutory Eligibility Pre-Check Passed
            </h3>
            <p className="text-xs text-emerald-700 mt-1">
              Applicant age ({createdApp.applicant.calculatedAge} yrs) and household income (${createdApp.applicant.annualIncome.toLocaleString()}) satisfy state law.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              Step 2: Attach Supporting Documents for AI Semantic Screening
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              Select an AI testing scenario to simulate document upload and cross-document verification:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedPreset === 'MATCHING'
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="preset"
                  value="MATCHING"
                  checked={selectedPreset === 'MATCHING'}
                  onChange={() => setSelectedPreset('MATCHING')}
                  className="sr-only"
                />
                <span className="text-xs font-bold text-slate-900 block">Scenario 1: Perfectly Matching</span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Valid National ID and valid current Income Certificate matching application.
                </span>
              </label>

              <label
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedPreset === 'NAME_MISMATCH'
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="preset"
                  value="NAME_MISMATCH"
                  checked={selectedPreset === 'NAME_MISMATCH'}
                  onChange={() => setSelectedPreset('NAME_MISMATCH')}
                  className="sr-only"
                />
                <span className="text-xs font-bold text-slate-900 block">Scenario 2: Name Discrepancy</span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  National ID card name differs from application form.
                </span>
              </label>

              <label
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedPreset === 'EXPIRED_CERT'
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="preset"
                  value="EXPIRED_CERT"
                  checked={selectedPreset === 'EXPIRED_CERT'}
                  onChange={() => setSelectedPreset('EXPIRED_CERT')}
                  className="sr-only"
                />
                <span className="text-xs font-bold text-slate-900 block">Scenario 3: Expired Certificate</span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Income Certificate has lapsed past its 12-month validity period.
                </span>
              </label>
            </div>
          </div>

          <div className="pt-4 flex justify-between items-center border-t border-slate-100">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              ← Back to Details
            </button>
            <button
              type="button"
              onClick={handleStep2Verify}
              disabled={loading}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-md transition-all flex items-center gap-2"
            >
              {loading ? 'AI Engine Analyzing...' : 'Run Google Gemini AI Verification →'}
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* STEP 3: OUTCOME, DISCREPANCIES & PLAIN GUIDANCE                */}
      {/* ============================================================== */}
      {step === 3 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          {/* Rejection by Statutory Rules Engine */}
          {createdApp?.status === 'STATUTORY_REJECTED' && (
            <div>
              <div className="p-5 bg-rose-50 border border-rose-200 rounded-2xl mb-6">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">⛔</span>
                  <div>
                    <h3 className="text-base font-black text-rose-900">
                      Application Deterministically Rejected (Statutory Ineligibility)
                    </h3>
                    <p className="text-xs text-rose-700 mt-0.5">
                      Tracking ID: <span className="font-mono font-bold">{createdApp.trackingId}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-rose-200 pt-3">
                  <span className="text-xs font-bold text-rose-900 uppercase tracking-wider block mb-1">
                    Statutory Legal Violation(s):
                  </span>
                  <ul className="list-disc list-inside space-y-1 text-xs text-rose-800">
                    {createdApp.statutoryAssessment?.reasons?.map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  ← Correct and Re-apply
                </button>
              </div>
            </div>
          )}

          {/* AI Verification Outcome */}
          {verificationResult && (
            <div className="space-y-6">
              {/* Outcome Header Banner */}
              <div
                className={`p-5 rounded-2xl border ${
                  verificationResult.status === 'AUTO_APPROVED'
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {verificationResult.status === 'AUTO_APPROVED' ? '🎉' : '⚠️'}
                      </span>
                      <h3
                        className={`text-lg font-black ${
                          verificationResult.status === 'AUTO_APPROVED' ? 'text-emerald-900' : 'text-amber-900'
                        }`}
                      >
                        {verificationResult.status === 'AUTO_APPROVED'
                          ? 'Application Automatically Approved!'
                          : 'Application Submitted & Flagged for Officer Review'}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Tracking ID: <span className="font-mono font-bold text-slate-900">{verificationResult.trackingId}</span>
                    </p>
                  </div>

                  <StatusBadge
                    status={verificationResult.status}
                    riskScore={verificationResult.aiAssessment?.riskScore}
                  />
                </div>

                {/* Plain-Language Citizen Guidance Box */}
                <div className="mt-4 pt-4 border-t border-slate-200/60">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    💬 Citizen Guidance (AI Plain-Language Explanation):
                  </span>
                  <p className="text-sm font-medium text-slate-800 bg-white/70 p-3 rounded-xl border border-slate-200">
                    "{verificationResult.aiAssessment?.plainLanguageExplanation}"
                  </p>
                </div>
              </div>

              {/* Discrepancies Table */}
              {verificationResult.aiAssessment?.discrepancies?.length > 0 && (
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Detected Discrepancies ({verificationResult.aiAssessment.discrepancies.length})
                    </h4>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {verificationResult.aiAssessment.discrepancies.map((d, i) => (
                      <div key={i} className="p-4 flex flex-col sm:flex-row justify-between items-start gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900">{d.field}</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                d.severity === 'HIGH'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {d.severity}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">{d.description}</p>
                          {d.evidence && (
                            <span className="text-[11px] text-slate-500 font-mono mt-1 block">
                              Evidence: {d.evidence}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 flex justify-between items-center border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setCreatedApp(null);
                    setVerificationResult(null);
                  }}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Start New Application
                </button>

                <a
                  href="/officer"
                  className="px-5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow transition-all"
                >
                  View in Officer Cockpit →
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
