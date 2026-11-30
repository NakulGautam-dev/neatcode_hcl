import { useMemo } from 'react';
import StatusBadge from '../../../components/StatusBadge';

const riskColors = {
  HIGH: 'text-red-600 bg-red-50',
  MEDIUM: 'text-yellow-600 bg-yellow-50',
  LOW: 'text-green-600 bg-green-50',
};

function getRiskLevel(score) {
  if (score >= 0.7) return 'HIGH';
  if (score >= 0.3) return 'MEDIUM';
  return 'LOW';
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export default function ApplicationTable({ applications, onSelectApplication, loading }) {
  const sortedApps = useMemo(() => {
    if (!applications?.length) return [];
    return [...applications].sort((a, b) => {
      // Priority: PENDING_OFFICER_REVIEW first, then by risk score descending
      const statusPriority = { PENDING_OFFICER_REVIEW: 0, OFFICER_APPROVED: 1, OFFICER_REJECTED: 1 };
      const aPriority = statusPriority[a.status] ?? 2;
      const bPriority = statusPriority[b.status] ?? 2;
      if (aPriority !== bPriority) return aPriority - bPriority;
      const aRisk = a.verification?.riskScore ?? a.riskScore ?? 0;
      const bRisk = b.verification?.riskScore ?? b.riskScore ?? 0;
      return bRisk - aRisk;
    });
  }, [applications]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12">
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
          <p className="text-gray-500 text-sm">Loading applications…</p>
        </div>
      </div>
    );
  }

  if (!sortedApps.length) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-gray-700 font-medium mb-1">No applications found</h3>
        <p className="text-gray-400 text-sm">No applications match the current filter criteria.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Tracking ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Applicant
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Submitted
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Risk Score
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedApps.map((app) => {
              const riskScore = app.verification?.riskScore ?? app.riskScore ?? 0;
              const riskLevel = getRiskLevel(riskScore);
              const riskStyle = riskColors[riskLevel];
              const isPending = app.status === 'PENDING_OFFICER_REVIEW';

              return (
                <tr
                  key={app._id}
                  className={`hover:bg-gray-50 transition-colors cursor-pointer ${isPending ? 'border-l-4 border-l-yellow-400' : ''}`}
                  onClick={() => onSelectApplication(app._id)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-mono font-medium text-blue-600">
                      {app.trackingId || app._id?.slice(-8)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{app.fullName || '—'}</p>
                      <p className="text-xs text-gray-500">
                        Income: ${(app.annualIncome || 0).toLocaleString()}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(app.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${riskStyle}`}>
                      {(riskScore * 100).toFixed(0)}% — {riskLevel}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectApplication(app._id);
                      }}
                    >
                      Review →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
