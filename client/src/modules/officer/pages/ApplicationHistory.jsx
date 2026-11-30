import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import officerApi from '../services/officerApi';
import StatusBadge from '../../../components/StatusBadge';

export default function ApplicationHistory() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        // Fetch all reviewed (approved + rejected) applications
        const [approvedRes, rejectedRes] = await Promise.allSettled([
          officerApi.getApplications({ status: 'OFFICER_APPROVED', limit: 100 }),
          officerApi.getApplications({ status: 'OFFICER_REJECTED', limit: 100 }),
        ]);

        const approved = approvedRes.status === 'fulfilled'
          ? (approvedRes.value.data?.applications || approvedRes.value.data || [])
          : [];
        const rejected = rejectedRes.status === 'fulfilled'
          ? (rejectedRes.value.data?.applications || rejectedRes.value.data || [])
          : [];

        // Combine and sort by most recent
        const all = [...approved, ...rejected].sort(
          (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
        );
        setApplications(all);
      } catch (err) {
        console.error('Failed to fetch history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Review History</h1>
          <p className="text-sm text-gray-500 mt-1">
            All applications that have been reviewed with officer decisions
          </p>
        </div>

        {applications.length > 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Tracking ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Applicant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Decision
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-mono font-medium text-blue-600">
                      {app.trackingId || app._id?.slice(-8)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {app.fullName || '—'}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(app.updatedAt || app.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => navigate(`/officer/applications/${app._id}`)}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium hover:underline"
                      >
                        View Details →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <p className="text-gray-400">No reviewed applications yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
