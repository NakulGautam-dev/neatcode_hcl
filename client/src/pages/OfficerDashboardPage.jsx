// client/src/pages/OfficerDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationService } from '../services/applicationService';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, formatCurrency } from '../utils/formatters';

export const OfficerDashboardPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const loadQueue = async () => {
    setLoading(true);
    try {
      const data = await applicationService.listApplications();
      setApplications(data || []);
    } catch {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.trackingId?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const totalCount = applications.length;
  const passedCount = applications.filter((a) => a.statutoryAssessment?.passed).length;
  const rejectedCount = totalCount - passedCount;

  return (
    <div className="space-y-6">
      {/* Officer Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Officer Review Cockpit</h1>
          <p className="text-xs text-slate-500 mt-1">
            Authoritative triage queue for statutory welfare scheme determinations
          </p>
        </div>
        <button
          type="button"
          onClick={loadQueue}
          className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition"
        >
          ↻ Refresh Triage Queue
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Ingested</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{totalCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Across all citizen submissions</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-600">Statutory Eligible</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">{passedCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Passed Age & Income ceiling checks</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-red-500">Statutory Ineligible</div>
          <div className="text-2xl font-black text-red-600 mt-1">{rejectedCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Failed non-negotiable statutory rules</p>
        </div>
      </div>

      {/* Triage Search & Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Search by name or tracking ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-400 text-[11px] uppercase font-bold">Filter:</span>
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterRisk(tab)}
              className={`px-3 py-1 rounded-md font-medium text-xs transition ${
                filterRisk === tab
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Triage Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            Loading officer queue...
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No applications match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Tracking ID</th>
                  <th className="px-6 py-3">Applicant Name</th>
                  <th className="px-6 py-3">Declared Income</th>
                  <th className="px-6 py-3">Statutory Rule Check</th>
                  <th className="px-6 py-3">Current Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredApps.map((app) => (
                  <tr key={app._id || app.trackingId} className="hover:bg-slate-50/80 transition">
                    <td className="px-6 py-4 font-mono font-bold text-indigo-600">{app.trackingId}</td>
                    <td className="px-6 py-4 font-semibold text-slate-900">{app.fullName}</td>
                    <td className="px-6 py-4">{formatCurrency(app.annualIncome)}</td>
                    <td className="px-6 py-4">
                      {app.statutoryAssessment?.passed ? (
                        <span className="inline-flex items-center text-emerald-700 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                          Eligible
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-red-700 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5"></span>
                          Ineligible
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={app.status} size="sm" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/officer/review/${app.trackingId}`}
                        className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-md font-semibold text-xs transition shadow-xs"
                      >
                        Open Cockpit →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
