// client/src/pages/OfficerCockpit.jsx
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export default function OfficerCockpit() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('PENDING_OFFICER_REVIEW');

  // Selected application for deep inspection
  const [selectedApp, setSelectedApp] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);

  // Decision form state
  const [decisionRemarks, setDecisionRemarks] = useState('');
  const [decisionSubmitting, setDecisionSubmitting] = useState(false);
  const [decisionError, setDecisionError] = useState(null);

  useEffect(() => {
    fetchQueue();
  }, [filterStatus]);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus !== 'ALL') params.status = filterStatus;
      const res = await api.get('/officer/applications', { params });
      setApplications(res.data.data.applications || []);
    } catch (err) {
      console.error('Failed to fetch officer queue:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInspect = async (trackingId) => {
    setInspectLoading(true);
    setDecisionError(null);
    setDecisionRemarks('');
    try {
      const res = await api.get(`/officer/applications/${trackingId}`);
      setSelectedApp(res.data.data);
    } catch (err) {
      console.error('Failed to load application detail:', err);
    } finally {
      setInspectLoading(false);
    }
  };

  const handleDecision = async (decision) => {
    if (!decisionRemarks || decisionRemarks.trim().length < 5) {
      setDecisionError('Mandatory justification remarks are required (minimum 5 characters).');
      return;
    }

    setDecisionSubmitting(true);
    setDecisionError(null);

    try {
      await api.post(`/officer/applications/${selectedApp.trackingId}/decision`, {
        decision,
        remarks: decisionRemarks.trim(),
        officerName: user?.fullName || 'Senior Verification Officer',
      });

      // Refresh application detail and queue
      await handleInspect(selectedApp.trackingId);
      await fetchQueue();
    } catch (err) {
      setDecisionError(err.response?.data?.error?.message || err.message || 'Decision failed');
    } finally {
      setDecisionSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Cockpit Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800 text-xs font-bold uppercase tracking-wider">
              Human-In-The-Loop Authority
            </span>
            <span className="text-xs text-slate-500 font-mono">Duty Officer: {user?.fullName}</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Officer Verification Cockpit
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Triage flagged citizen onboarding applications with AI discrepancy insights and authoritative statutory sign-off.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
          {[
            { id: 'PENDING_OFFICER_REVIEW', label: 'Pending Review' },
            { id: 'ALL', label: 'All Applications' },
            { id: 'AUTO_APPROVED', label: 'Auto-Approved' },
            { id: 'OFFICER_APPROVED', label: 'Officer Approved' },
            { id: 'OFFICER_REJECTED', label: 'Officer Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterStatus === tab.id
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Left Triage Queue, Right Deep Inspection Cockpit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ============================================================== */}
        {/* LEFT COLUMN: APPLICATION TRIAGE LIST                          */}
        {/* ============================================================== */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Applications Queue ({applications.length})
            </span>
            <button
              onClick={fetchQueue}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
            >
              ↻ Refresh Queue
            </button>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-sm bg-white rounded-2xl border border-slate-200">
              Loading queue records...
            </div>
          ) : applications.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm bg-white rounded-2xl border border-slate-200">
              No applications currently matching this filter.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
              {applications.map((app) => (
                <div
                  key={app.trackingId}
                  onClick={() => handleInspect(app.trackingId)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedApp?.trackingId === app.trackingId
                      ? 'bg-indigo-50/50 border-indigo-500 ring-2 ring-indigo-400 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{app.applicantName}</h4>
                      <p className="text-xs font-mono text-slate-500">{app.trackingId}</p>
                    </div>
                    <StatusBadge status={app.status} riskScore={app.riskScore} />
                  </div>

                  <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                    <span>Income: <strong>${app.annualIncome.toLocaleString()}</strong></span>
                    <span>•</span>
                    <span>Age: <strong>{app.calculatedAge}</strong></span>
                    <span>•</span>
                    <span className="text-rose-600 font-medium">
                      Flags: <strong>{app.discrepancyCount}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* RIGHT COLUMN: DEEP INSPECTION & AUTHORITATIVE ACTION          */}
        {/* ============================================================== */}
        <div className="lg:col-span-7">
          {inspectLoading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
              Loading deep inspection package...
            </div>
          ) : !selectedApp ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-400 text-sm flex flex-col items-center justify-center min-h-[450px]">
              <span className="text-4xl mb-3">🔍</span>
              <p className="font-bold text-slate-700">Select an application from the queue</p>
              <p className="text-xs text-slate-500 mt-1">
                Click any card on the left to inspect applicant data, Gemini AI discrepancies, and execute decisions.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
              {/* Inspection Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Deep Inspection Package
                  </span>
                  <h3 className="text-xl font-black text-slate-900 font-mono">
                    {selectedApp.trackingId}
                  </h3>
                </div>
                <StatusBadge
                  status={selectedApp.status}
                  riskScore={selectedApp.aiAssessment?.riskScore}
                />
              </div>

              {/* AI Officer Executive Briefing */}
              {selectedApp.aiAssessment?.officerBriefing && (
                <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
                  <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider block mb-1">
                    🤖 AI Executive Briefing (Google Gemini):
                  </span>
                  <p className="text-xs text-indigo-900 font-medium leading-relaxed">
                    "{selectedApp.aiAssessment.officerBriefing}"
                  </p>
                </div>
              )}

              {/* Side-by-Side: Form Data vs Extracted Documents */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Applicant Stated Form Details
                  </h5>
                  <div className="space-y-1 text-xs">
                    <p><span className="text-slate-500">Name:</span> <strong className="text-slate-900">{selectedApp.applicant.fullName}</strong></p>
                    <p><span className="text-slate-500">DOB:</span> <strong className="text-slate-900">{selectedApp.applicant.dateOfBirth} ({selectedApp.applicant.calculatedAge} yrs)</strong></p>
                    <p><span className="text-slate-500">Income:</span> <strong className="text-slate-900">${selectedApp.applicant.annualIncome.toLocaleString()}</strong></p>
                    <p><span className="text-slate-500">Phone:</span> <strong className="text-slate-900">{selectedApp.applicant.phone}</strong></p>
                    <p><span className="text-slate-500">Address:</span> <strong className="text-slate-900">{selectedApp.applicant.address}</strong></p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    AI Document Extraction (Gemini)
                  </h5>
                  <div className="space-y-1 text-xs">
                    <p>
                      <span className="text-slate-500">ID Name:</span>{' '}
                      <strong className="text-slate-900">
                        {selectedApp.aiAssessment?.extractedData?.idDocument?.fullName || 'Not extracted'}
                      </strong>
                    </p>
                    <p>
                      <span className="text-slate-500">ID DOB:</span>{' '}
                      <strong className="text-slate-900">
                        {selectedApp.aiAssessment?.extractedData?.idDocument?.dateOfBirth || 'Not extracted'}
                      </strong>
                    </p>
                    <p>
                      <span className="text-slate-500">Income Proof:</span>{' '}
                      <strong className="text-slate-900">
                        ${selectedApp.aiAssessment?.extractedData?.incomeDocument?.statedIncome?.toLocaleString() || 'N/A'}
                      </strong>
                    </p>
                    <p>
                      <span className="text-slate-500">Cert Expiry:</span>{' '}
                      <strong className="text-slate-900">
                        {selectedApp.aiAssessment?.extractedData?.incomeDocument?.expiryDate || 'N/A'}
                      </strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Discrepancies Breakdown */}
              {selectedApp.aiAssessment?.discrepancies?.length > 0 && (
                <div>
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Discrepancy Breakdown
                  </h5>
                  <div className="space-y-2">
                    {selectedApp.aiAssessment.discrepancies.map((d, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-white rounded-lg border border-slate-200 flex justify-between items-start text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900 mr-2">{d.type}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              d.severity === 'HIGH' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {d.severity}
                          </span>
                          <p className="text-slate-600 mt-1">{d.description}</p>
                          {d.evidence && <span className="font-mono text-slate-400 mt-0.5 block">{d.evidence}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Existing Officer Review History */}
              {selectedApp.officerReview?.decision && (
                <div className="p-4 rounded-xl bg-slate-100 border border-slate-200">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Finalized Officer Review Record (Immutable)
                  </span>
                  <p className="text-xs text-slate-900">
                    Decision: <strong>{selectedApp.officerReview.decision}</strong> by <strong>{selectedApp.officerReview.reviewedBy}</strong>
                  </p>
                  <p className="text-xs text-slate-700 mt-1">
                    Remarks: "{selectedApp.officerReview.remarks}"
                  </p>
                </div>
              )}

              {/* Authoritative Action Decision Box (If not yet finalized) */}
              {!['OFFICER_APPROVED', 'OFFICER_REJECTED', 'STATUTORY_REJECTED'].includes(selectedApp.status) && (
                <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <span>⚖️</span> Authoritative Statutory Decision Execution
                  </h4>
                  <p className="text-xs text-slate-300">
                    As an authorized public officer, review the evidence above, enter mandatory justification remarks, and execute the final decision.
                  </p>

                  {decisionError && (
                    <div className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs rounded-lg">
                      {decisionError}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Mandatory Officer Justification Remarks (Audit Required)
                    </label>
                    <textarea
                      rows={2}
                      value={decisionRemarks}
                      onChange={(e) => setDecisionRemarks(e.target.value)}
                      placeholder="e.g. Identity verified manually via reference list; minor spelling variation accepted..."
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex gap-3 justify-end">
                    <button
                      type="button"
                      disabled={decisionSubmitting}
                      onClick={() => handleDecision('OFFICER_REJECTED')}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow"
                    >
                      {decisionSubmitting ? 'Submitting...' : '✕ Reject Application'}
                    </button>
                    <button
                      type="button"
                      disabled={decisionSubmitting}
                      onClick={() => handleDecision('OFFICER_APPROVED')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow"
                    >
                      {decisionSubmitting ? 'Submitting...' : '✓ Approve Application'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
