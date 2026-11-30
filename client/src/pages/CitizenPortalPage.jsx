// client/src/pages/CitizenPortalPage.jsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApplication } from '../hooks/useApplication';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, formatCurrency } from '../utils/formatters';

export const CitizenPortalPage = () => {
  const { user } = useAuth();
  const { applications, loading, error, loadApplications } = useApplication();

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 rounded-2xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full text-indigo-100">
            Citizen Aid Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-2">Welcome, {user?.fullName || 'Applicant'}</h1>
          <p className="text-sm text-indigo-100 mt-1 max-w-xl">
            Track your welfare scheme applications, review automated statutory eligibility assessments, and resolve any pre-submission discrepancies.
          </p>
        </div>
        <div>
          <Link
            to="/apply"
            className="inline-flex items-center px-5 py-3 rounded-xl bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 shadow-md transition"
          >
            + Start New Application
          </Link>
        </div>
      </div>

      {/* Statutory Rules Overview Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Statutory Rule 1
          </div>
          <div className="text-lg font-bold text-slate-900">Minimum Age: 18</div>
          <p className="text-xs text-slate-500 mt-1">
            Applicants must be at least 18 years of age on date of submission.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Statutory Rule 2
          </div>
          <div className="text-lg font-bold text-slate-900">Income Limit: $35,000</div>
          <p className="text-xs text-slate-500 mt-1">
            Gross annual household income cannot exceed thirty-five thousand dollars.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Statutory Rule 3
          </div>
          <div className="text-lg font-bold text-slate-900">Mandatory Documents</div>
          <p className="text-xs text-slate-500 mt-1">
            Both National Identity Card and Income Certificate are strictly required.
          </p>
        </div>
      </div>

      {/* Applications List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Your Submitted Applications</h2>
          <button
            type="button"
            onClick={loadApplications}
            className="text-xs text-indigo-600 font-semibold hover:underline"
          >
            Refresh List
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            Loading applications...
          </div>
        ) : error ? (
          <div className="p-6 text-center text-xs text-red-600 bg-red-50">{error}</div>
        ) : applications.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 text-xl mx-auto mb-3">
              📋
            </div>
            <h3 className="text-sm font-bold text-slate-800">No applications on file yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Get started by applying for state social welfare assistance through our automated intake wizard.
            </p>
            <Link
              to="/apply"
              className="mt-4 inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700 transition"
            >
              Apply Now
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {applications.map((app) => (
              <div key={app._id || app.trackingId} className="p-6 hover:bg-slate-50/60 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {app.trackingId}
                    </span>
                    <StatusBadge status={app.status || 'SUBMITTED'} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 pt-1">{app.fullName}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>DOB: {formatDate(app.dateOfBirth)}</span>
                    <span>•</span>
                    <span>Annual Income: {formatCurrency(app.annualIncome)}</span>
                    <span>•</span>
                    <span>Submitted: {formatDate(app.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {app.statutoryAssessment && (
                    <div className="text-right hidden sm:block">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Statutory Check
                      </div>
                      <span className={`text-xs font-bold ${
                        app.statutoryAssessment.passed ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {app.statutoryAssessment.passed ? 'Eligible' : 'Ineligible'}
                      </span>
                    </div>
                  )}

                  <Link
                    to={`/officer/review/${app.trackingId}`}
                    className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition shadow-xs"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
