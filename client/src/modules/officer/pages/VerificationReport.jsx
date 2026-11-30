import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import officerApi from '../services/officerApi';
import StatusBadge from '../../../components/StatusBadge';

export default function VerificationReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [verification, setVerification] = useState(null);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [verRes, appRes] = await Promise.allSettled([
          officerApi.getVerification(id),
          officerApi.getApplicationDetail(id),
        ]);
        if (verRes.status === 'fulfilled') {
          setVerification(verRes.value.data?.verification || verRes.value.data || null);
        }
        if (appRes.status === 'fulfilled') {
          const appData = appRes.value.data?.application || appRes.value.data;
          setApplication(appData);
          if (!verification && appData?.verification) {
            setVerification(appData.verification);
          }
        }
      } catch (err) {
        console.error('Failed to load verification report:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(`/officer/applications/${id}`)}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 mb-6"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Application Review
        </button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Verification Report</h1>
            <p className="text-sm text-gray-500 mt-1">
              Comprehensive AI analysis and statutory compliance report
            </p>
          </div>
          {application && <StatusBadge status={application.status} />}
        </div>

        {verification ? (
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">
                Assessment Summary
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">
                    {(verification.riskScore * 100).toFixed(0)}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Risk Score</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">
                    {verification.discrepancies?.length || 0}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Discrepancies</p>
                </div>
                <div className="text-center">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                    verification.recommendation === 'AUTO_APPROVE'
                      ? 'bg-green-100 text-green-700'
                      : verification.recommendation === 'REJECT'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {verification.recommendation}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">AI Recommendation</p>
                </div>
                <div className="text-center">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                    verification.fallbackUsed ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {verification.fallbackUsed ? 'Fallback' : 'Gemini AI'}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">Engine Used</p>
                </div>
              </div>
            </div>

            {/* Officer Briefing */}
            {verification.officerBriefing && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
                <h4 className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2">
                  🤖 AI Executive Briefing for Officer
                </h4>
                <p className="text-sm text-blue-900 leading-relaxed">{verification.officerBriefing}</p>
              </div>
            )}

            {/* Plain Language Explanation */}
            {verification.plainLanguageExplanation && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
                <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  📝 Citizen-Facing Explanation
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed">{verification.plainLanguageExplanation}</p>
              </div>
            )}

            {/* Discrepancies Detail */}
            {verification.discrepancies?.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">
                  Discrepancy Details
                </h3>
                <div className="space-y-3">
                  {verification.discrepancies.map((disc, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <span className="text-lg">
                        {disc.severity === 'HIGH' ? '🔴' : disc.severity === 'MEDIUM' ? '🟡' : '🟢'}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold text-gray-800 capitalize">
                            {disc.field?.replace(/_/g, ' ')}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            disc.severity === 'HIGH' ? 'bg-red-100 text-red-700'
                            : disc.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-green-100 text-green-700'
                          }`}>
                            {disc.severity}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{disc.description}</p>
                        {disc.evidence && (
                          <p className="text-xs text-gray-400 mt-1 font-mono">
                            Evidence: {disc.evidence}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Evaluated At */}
            {verification.evaluatedAt && (
              <p className="text-xs text-gray-400 text-center">
                Report generated: {new Date(verification.evaluatedAt).toLocaleString()}
              </p>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <p className="text-gray-400">No verification report available for this application.</p>
          </div>
        )}
      </div>
    </div>
  );
}
