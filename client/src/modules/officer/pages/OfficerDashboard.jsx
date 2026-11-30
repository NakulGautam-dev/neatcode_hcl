import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import officerApi from '../services/officerApi';
import ApplicationTable from '../components/ApplicationTable';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter !== 'ALL') params.status = filter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const [appsRes, statsRes] = await Promise.all([
        officerApi.getApplications(params),
        officerApi.getDashboardStats(),
      ]);

      setApplications(appsRes.data?.applications || appsRes.data || []);
      setStats(statsRes.data || {});
    } catch (err) {
      console.error('Failed to load officer dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [filter, searchQuery]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSelectApplication = (id) => {
    navigate(`/officer/applications/${id}`);
  };

  const filterButtons = [
    { key: 'ALL', label: 'All', count: stats?.total },
    { key: 'PENDING_OFFICER_REVIEW', label: 'Pending Review', count: stats?.pendingReview },
    { key: 'OFFICER_APPROVED', label: 'Approved', count: stats?.approved },
    { key: 'OFFICER_REJECTED', label: 'Rejected', count: stats?.rejected },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Officer Review Cockpit</h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back, <span className="font-medium">{user?.fullName || 'Officer'}</span>. Review flagged citizen applications below.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Pending Review"
            value={stats?.pendingReview ?? '—'}
            icon="⏳"
            color="yellow"
          />
          <StatCard
            title="Approved"
            value={stats?.approved ?? '—'}
            icon="✅"
            color="green"
          />
          <StatCard
            title="Rejected"
            value={stats?.rejected ?? '—'}
            icon="❌"
            color="red"
          />
          <StatCard
            title="High Risk"
            value={stats?.highRisk ?? '—'}
            icon="🔴"
            color="red"
          />
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {filterButtons.map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${filter === key
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-600'
                  }`}
              >
                {label}
                {count !== undefined && count !== null && (
                  <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs font-bold
                    ${filter === key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                    {count}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search by tracking ID or name…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-72 pl-10 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Applications Table */}
        <ApplicationTable
          applications={applications}
          onSelectApplication={handleSelectApplication}
          loading={loading}
        />

        {/* Refresh */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={fetchData}
            disabled={loading}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
          >
            <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  const colorMap = {
    yellow: 'bg-yellow-50 border-yellow-200',
    green: 'bg-green-50 border-green-200',
    red: 'bg-red-50 border-red-200',
    blue: 'bg-blue-50 border-blue-200',
  };

  return (
    <div className={`rounded-xl border-2 p-5 ${colorMap[color] || colorMap.blue}`}>
      <div className="flex items-center justify-between">
        <span className="text-2xl">{icon}</span>
        <span className="text-2xl font-bold text-gray-900">{value}</span>
      </div>
      <p className="mt-2 text-sm font-medium text-gray-600">{title}</p>
    </div>
  );
}
