// client/src/pages/OfficerReviewDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationService } from '../services/applicationService';
import { StatusBadge } from '../components/StatusBadge';
import { DiscrepancyCard } from '../components/DiscrepancyCard';
import { DocumentViewer } from '../components/DocumentViewer';
import { formatCurrency, formatDate } from '../utils/formatters';

export const OfficerReviewDetailPage = () => {
  const { trackingId } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [remarks, setRemarks] = useState('');
  const [submittingDecision, setSubmittingDecision] = useState(false);
  const [decisionFeedback, setDecisionFeedback] = useState(null);

  useEffect(() => {
    const fetchApp = async () => {
      setLoading(true);
      try {
        const data = await applicationService.getApplication(trackingId);
        setApplication(data);
      } catch (err) {
        setError(err.message || 'Failed to load application details.');
      } finally {
        setLoading(false);
      }
    };

    fetchApp();
  }, [trackingId]);

  const handleDecision = async (decision) => {
    if (!remarks.trim()) {
      alert('Statutory audit requirement: Please enter officer remarks/justification before submitting a decision.');
      return;
    }

    setSubmittingDecision(true);
    try {
      await applicationService.submitOfficerDecision(application._id || trackingId, {
        decision,
        remarks,
      });

      setDecisionFeedback({
        decision,
        remarks,
        timestamp: new Date().toISOString(),
      });

      setApplication((prev) => ({
        ...prev,
        status: decision,
      }));
    } catch (err) {
      alert(`Decision execution failed: ${err.message}`);
    } finally {
      setSubmittingDecision(false);
    }
  };

  if (loading) {
    return (
      <div className="p-16 text-center text-sm text-slate-500">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        Loading application and AI verification artifacts...
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="p-8 bg-red-50 border border-red-200 rounded-xl text-center text-xs text-red-700">
        {error || 'Application record not found.'}
      </div>
    );
  }

  // Prototype mock discrepancies for verification cockpit demonstration
  const mockDiscrepancies = [
    {
      field: 'fullName',
      severity: 'LOW',
      description: "Minor spelling variation: 'Robert J Smith' on ID vs 'Bob Smith' on application.",
      evidence: "ID: Robert J Smith | Form: Bob Smith",
      recommendation: "Verify applicant identity via secondary signature or approve under low risk.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <span className="font-mono text-sm font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded">
              {application.trackingId}
            </span>
            <StatusBadge status={application.status} size="lg" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">{application.fullName}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Submitted on {formatDate(application.createdAt)} • Phone: {application.phone}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/officer')}
          className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          ← Back to Queue
        </button>
      </div>

      {/* Decision Feedback Banner */}
      {decisionFeedback && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 space-y-1">
          <p className="font-bold">✓ Authoritative Officer Decision Executed</p>
          <p>Status changed to: <strong>{decisionFeedback.decision}</strong></p>
          <p className="text-emerald-700 italic">Audit Remarks: "{decisionFeedback.remarks}"</p>
        </div>
      )}

      {/* 3-Column Layout: Form Data, Gemini Findings, and Decision Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Applicant Form & Synthetic Documents */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Form Declared Attributes
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2 flex justify-between">
                <span className="text-slate-500">Declared Name:</span>
                <span className="font-semibold text-slate-900">{application.fullName}</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="text-slate-500">Date of Birth:</span>
                <span className="font-semibold text-slate-900">{formatDate(application.dateOfBirth)}</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="text-slate-500">Declared Income:</span>
                <span className="font-semibold text-slate-900">{formatCurrency(application.annualIncome)}</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="text-slate-500">Address:</span>
                <span className="font-semibold text-slate-900 text-right">{application.address}</span>
              </div>
            </div>
          </div>

          {/* Synthetic Documents */}
          <DocumentViewer
            docType="ID_PROOF"
            title="National Identity Card"
            originalFileName="synthetic_id_card.pdf"
            extractedFields={{
              fullName: application.fullName,
              dateOfBirth: application.dateOfBirth?.substring(0, 10),
              idNumber: 'SYNTH-994821',
            }}
            confidence={{ fullName: 0.98, dateOfBirth: 0.95, idNumber: 0.99 }}
          />

          <DocumentViewer
            docType="INCOME_CERT"
            title="Income Certificate / Slip"
            originalFileName="synthetic_salary_slip.pdf"
            extractedFields={{
              statedIncome: `$${application.annualIncome}`,
              employer: 'State Logistics Co.',
              issueDate: '2024-01-15',
            }}
            confidence={{ statedIncome: 0.94, employer: 0.91 }}
          />
        </div>

        {/* Center Column: Deterministic Rules & AI Verification Findings */}
        <div className="space-y-6">
          {/* Statutory Assessment Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Statutory Rules Engine Result
            </h3>
            <div className="p-3 rounded-xl border bg-slate-50 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span>Statutory Pre-Check:</span>
                <span className={`font-bold ${
                  application.statutoryAssessment?.passed ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {application.statutoryAssessment?.passed ? 'PASSED (Statutory Compliant)' : 'FAILED'}
                </span>
              </div>
              {application.statutoryAssessment?.reasons?.map((reason, idx) => (
                <p key={idx} className="text-red-600 text-[11px] pt-1 border-t border-slate-200">
                  • {reason}
                </p>
              ))}
            </div>
          </div>

          {/* Gemini AI Summary & Discrepancies */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Gemini AI Discrepancy Detection
              </h3>
              <span className="text-[11px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                Risk Score: 0.15 (LOW)
              </span>
            </div>

            <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-indigo-900">Officer AI Briefing:</p>
              <p>
                Applicant declared income of {formatCurrency(application.annualIncome)} is consistent with the verified salary document. Minor typographical variance between ID name and application form is flagged for officer confirmation.
              </p>
            </div>

            <div className="space-y-3">
              {mockDiscrepancies.map((disc, idx) => (
                <DiscrepancyCard key={idx} discrepancy={disc} />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Authoritative Officer Decision Panel */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border-2 border-purple-200 shadow-md space-y-4">
            <h3 className="text-sm font-bold text-purple-900 uppercase tracking-wider flex items-center space-x-2">
              <span>⚖️</span>
              <span>Authoritative Sign-Off</span>
            </h3>

            <p className="text-xs text-slate-500">
              Only authorized officers can execute final statutory approval or rejection. Decisions are immutably logged.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Mandatory Officer Justification Remarks:
              </label>
              <textarea
                rows={4}
                required
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="State statutory basis and evidence verified (e.g. Identity confirmed against synthetic ID; meets income criteria)..."
                className="w-full p-3 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                disabled={submittingDecision}
                onClick={() => handleDecision('OFFICER_APPROVED')}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow transition disabled:opacity-50"
              >
                ✓ Execute Statutory Approval
              </button>

              <button
                type="button"
                disabled={submittingDecision}
                onClick={() => handleDecision('OFFICER_REJECTED')}
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow transition disabled:opacity-50"
              >
                ✕ Execute Statutory Rejection
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
