// client/src/pages/TrackApplication.jsx
import React, { useState } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function TrackApplication() {
  const [trackingId, setTrackingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [application, setApplication] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!trackingId.trim()) return;

    setLoading(true);
    setError(null);
    setApplication(null);

    try {
      const res = await api.get(`/applications/${trackingId.trim()}`);
      setApplication(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Application not found with that tracking ID.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Track Your Application Status
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Enter your unique CitizenAid tracking identifier (e.g. <span className="font-mono text-indigo-600 font-bold">APP-20261130-XXXX</span>) to check live verification outcomes.
        </p>
      </div>

      {/* Search Input Box */}
      <form onSubmit={handleSearch} className="flex gap-2 max-w-xl mx-auto mb-8">
        <input
          type="text"
          value={trackingId}
          onChange={(e) => setTrackingId(e.target.value)}
          placeholder="Enter Tracking ID (e.g. APP-20261130-XXXX)"
          className="flex-1 px-4 py-3 rounded-xl border border-slate-300 shadow-sm text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow transition-all"
        >
          {loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm text-center mb-6">
          {error}
        </div>
      )}

      {application && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Application Tracking ID</span>
              <h3 className="text-xl font-black text-slate-900 font-mono">{application.trackingId}</h3>
            </div>
            <StatusBadge status={application.status} riskScore={application.aiAssessment?.riskScore} />
          </div>

          {/* Plain-Language Citizen Guidance Box */}
          {application.aiAssessment?.plainLanguageExplanation && (
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
              <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider block mb-1">
                💬 Next Steps & Guidance:
              </span>
              <p className="text-sm text-indigo-950 font-medium">
                "{application.aiAssessment.plainLanguageExplanation}"
              </p>
            </div>
          )}

          {/* Applicant Summary */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-500 block">Applicant Name:</span>
              <strong className="text-slate-900 text-sm">{application.applicant.fullName}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Annual Income:</span>
              <strong className="text-slate-900 text-sm">${application.applicant.annualIncome.toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Calculated Age:</span>
              <strong className="text-slate-900 text-sm">{application.applicant.calculatedAge} years</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Submitted On:</span>
              <strong className="text-slate-900 text-sm">{new Date(application.createdAt).toLocaleDateString()}</strong>
            </div>
          </div>

          {/* Statutory Assessment Notice */}
          {application.statutoryAssessment && (
            <div
              className={`p-4 rounded-xl border text-xs ${
                application.statutoryAssessment.passed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <strong>Statutory Criteria Status:</strong> {application.statutoryAssessment.status}
              {application.statutoryAssessment.reasons?.length > 0 && (
                <ul className="list-disc list-inside mt-1 space-y-0.5">
                  {application.statutoryAssessment.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
