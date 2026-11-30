// client/src/pages/ApplicationWizardPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApplication } from '../hooks/useApplication';
import { calculateAge, formatCurrency } from '../utils/formatters';

export const ApplicationWizardPage = () => {
  const navigate = useNavigate();
  const { submitApplication, evaluateClientEligibility, loading, error } = useApplication();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: 'Robert J. Smith',
    dateOfBirth: '1995-05-12',
    annualIncome: 28000,
    phone: '+1-555-0199',
    address: '742 Evergreen Terrace, Springfield',
  });

  const [documentFiles, setDocumentFiles] = useState({
    hasNationalId: true,
    hasIncomeCert: true,
    idFileName: 'synthetic_national_id_robert.pdf',
    incomeFileName: 'synthetic_income_slip_28k.pdf',
  });

  const [submitSuccess, setSubmitSuccess] = useState(null);

  const calculatedAge = calculateAge(formData.dateOfBirth);
  const eligibility = evaluateClientEligibility(calculatedAge, Number(formData.annualIncome));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'annualIncome' ? (value === '' ? '' : Number(value)) : value,
    }));
  };

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        fullName: formData.fullName,
        dateOfBirth: formData.dateOfBirth,
        annualIncome: Number(formData.annualIncome),
        phone: formData.phone,
        address: formData.address,
      };

      const result = await submitApplication(payload);
      setSubmitSuccess(result);
    } catch {
      // Error handled by hook
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Wizard Header & Stepper */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Welfare Scheme Application Wizard</h1>
            <p className="text-xs text-slate-500">Automated intake & statutory pre-screening engine</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full">
            Step {currentStep} of 4
          </span>
        </div>

        {/* Stepper progress bar */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs font-medium text-slate-500">
          <div className={`py-1.5 border-b-2 ${currentStep >= 1 ? 'border-indigo-600 text-indigo-700 font-bold' : 'border-slate-200'}`}>
            1. Personal
          </div>
          <div className={`py-1.5 border-b-2 ${currentStep >= 2 ? 'border-indigo-600 text-indigo-700 font-bold' : 'border-slate-200'}`}>
            2. Income
          </div>
          <div className={`py-1.5 border-b-2 ${currentStep >= 3 ? 'border-indigo-600 text-indigo-700 font-bold' : 'border-slate-200'}`}>
            3. Documents
          </div>
          <div className={`py-1.5 border-b-2 ${currentStep >= 4 ? 'border-indigo-600 text-indigo-700 font-bold' : 'border-slate-200'}`}>
            4. Verification
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
          {error}
        </div>
      )}

      {/* Success Receipt State */}
      {submitSuccess ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
            ✓
          </div>
          <h2 className="text-xl font-bold text-slate-900">Application Submitted Successfully!</h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Your application has been registered with tracking ID{' '}
            <strong className="font-mono text-indigo-600">{submitSuccess.trackingId}</strong>.
          </p>

          <div className="p-4 bg-slate-50 rounded-xl max-w-md mx-auto text-left text-xs space-y-2 border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-500">Statutory Assessment:</span>
              <span className={`font-bold ${submitSuccess.statutoryAssessment?.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                {submitSuccess.statutoryAssessment?.passed ? 'Passed (Eligible)' : 'Ineligible'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status:</span>
              <span className="font-bold text-slate-800">{submitSuccess.status}</span>
            </div>
          </div>

          <div className="pt-4 flex justify-center space-x-3">
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow transition"
            >
              Go to Citizen Portal
            </button>
            <button
              type="button"
              onClick={() => navigate(`/officer/review/${submitSuccess.trackingId}`)}
              className="px-5 py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xs font-semibold shadow-xs transition"
            >
              Inspect in Officer Cockpit
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          {/* STEP 1: Personal Details */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Applicant Personal Identification
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Full Legal Name (as per National ID)
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    required
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Calculated Age: {calculatedAge} years</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Residential Address
                </label>
                <textarea
                  name="address"
                  rows={2}
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {/* STEP 2: Financial Assessment */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Financial Assessment & Income Self-Declaration
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Annual Household Income (USD $)
                </label>
                <input
                  type="number"
                  name="annualIncome"
                  required
                  min={0}
                  step={500}
                  value={formData.annualIncome}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Scheme Statutory Limit: Max $35,000/year. Current value: {formatCurrency(formData.annualIncome)}
                </p>
              </div>

              {/* Real-time statutory rules preview */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Real-time Statutory Evaluation:
                </div>
                <div className="text-xs flex items-center justify-between">
                  <span>Age Rule (Min 18):</span>
                  <span className={`font-semibold ${calculatedAge >= 18 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {calculatedAge >= 18 ? `Passed (${calculatedAge} yrs)` : `Failed (Underage)`}
                  </span>
                </div>
                <div className="text-xs flex items-center justify-between">
                  <span>Income Rule (Max $35,000):</span>
                  <span className={`font-semibold ${formData.annualIncome <= 35000 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formData.annualIncome <= 35000 ? 'Passed (Under limit)' : 'Failed (Exceeds limit)'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Documents Upload */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Synthetic Supporting Documents
              </h2>
              <p className="text-xs text-slate-500">
                Attach synthetic document scans for multimodal AI extraction and cross-document verification.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* National ID Upload */}
                <div className="p-4 border-2 border-dashed border-indigo-200 rounded-xl bg-indigo-50/30 text-center space-y-2">
                  <div className="text-indigo-600 text-2xl font-bold">🪪</div>
                  <h4 className="text-xs font-bold text-slate-800">National ID Card</h4>
                  <p className="text-[11px] text-slate-500 font-mono truncate">{documentFiles.idFileName}</p>
                  <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-semibold rounded">
                    Ready for Gemini Scan
                  </span>
                </div>

                {/* Income Certificate Upload */}
                <div className="p-4 border-2 border-dashed border-emerald-200 rounded-xl bg-emerald-50/30 text-center space-y-2">
                  <div className="text-emerald-600 text-2xl font-bold">📄</div>
                  <h4 className="text-xs font-bold text-slate-800">Income Certificate / Salary Slip</h4>
                  <p className="text-[11px] text-slate-500 font-mono truncate">{documentFiles.incomeFileName}</p>
                  <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-semibold rounded">
                    Ready for Gemini Scan
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Review & Pre-submission Verification */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Pre-Submission Verification Summary
              </h2>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Applicant:</span>
                  <span className="font-bold text-slate-900">{formData.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Age:</span>
                  <span className="font-bold text-slate-900">{calculatedAge} years</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Declared Annual Income:</span>
                  <span className="font-bold text-slate-900">{formatCurrency(formData.annualIncome)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Statutory Eligibility:</span>
                  <span className={`font-bold ${eligibility.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                    {eligibility.passed ? 'ELIGIBLE TO APPLY' : 'INELIGIBLE'}
                  </span>
                </div>
              </div>

              {!eligibility.passed && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                  <p className="font-bold mb-1">Statutory Non-Compliance Notice:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    {eligibility.reasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Wizard Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                ← Back
              </button>
            ) : (
              <div></div>
            )}

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow transition"
              >
                Continue →
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-md transition disabled:opacity-50"
              >
                {loading ? 'Submitting & Evaluating...' : 'Confirm & Submit Application'}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
