import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import officerApi from '../services/officerApi';
import VerificationCard from '../components/VerificationCard';
import DocumentViewer from '../components/DocumentViewer';
import DecisionPanel from '../components/DecisionPanel';
import StatusBadge from '../../../components/StatusBadge';

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [verification, setVerification] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [decisionSuccess, setDecisionSuccess] = useState(null);
  const [error, setError] = useState(null);

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch the application detail (officer review package)
      const detailRes = await officerApi.getApplicationDetail(id);
      const appData = detailRes.data?.application || detailRes.data;
      setApplication(appData);

      // Verification might be embedded or separate
      if (appData?.verification) {
        setVerification(appData.verification);
      } else {
        try {
          const verRes = await officerApi.getVerification(id);
          setVerification(verRes.data?.verification || verRes.data || null);
        } catch {
          setVerification(null);
        }
      }

      // Documents might be embedded or separate
      if (appData?.documents) {
        setDocuments(appData.documents);
      } else {
        try {
          const docsRes = await officerApi.getDocuments(id);
          setDocuments(docsRes.data?.documents || docsRes.data || []);
        } catch {
          setDocuments([]);
        }
      }
    } catch (err) {
      console.error('Failed to load application details:', err);
      setError('Failed to load application details. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleDecision = async ({ decision, remarks }) => {
    setSubmitting(true);
    setDecisionSuccess(null);
    try {
      await officerApi.submitDecision(id, { decision, remarks });
      setDecisionSuccess(
        decision === 'OFFICER_APPROVED'
          ? 'Application has been approved successfully.'
          : 'Application has been rejected.'
      );
      // Refresh data to show updated status
      await fetchDetails();
    } catch (err) {
      console.error('Decision submission failed:', err);
      setError(err.response?.data?.error?.message || 'Failed to submit decision. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-gray-500 text-sm">Loading application details…</p>
        </div>
      </div>
    );
  }

  if (error && !application) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg font-medium mb-4">{error}</p>
          <button
            onClick={() => navigate('/officer')}
            className="text-blue-600 hover:underline font-medium"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button & Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/officer')}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 mb-4"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Application Review</h1>
              <p className="text-sm text-gray-500 mt-1">
                Tracking ID: <span className="font-mono font-medium text-blue-600">
                  {application?.trackingId || id?.slice(-8)}
                </span>
              </p>
            </div>
            <StatusBadge status={application?.status} />
          </div>
        </div>

        {/* Success Banner */}
        {decisionSuccess && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
            <span className="text-xl">✅</span>
            <div>
              <p className="text-sm font-medium text-green-800">{decisionSuccess}</p>
              <p className="text-xs text-green-600 mt-0.5">Decision has been recorded in the audit trail.</p>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && application && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Main Content — 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column — Application Info + Documents (1/3) */}
          <div className="lg:col-span-1 space-y-6">
            {/* Applicant Information Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">
                Applicant Information
              </h3>
              <dl className="space-y-3">
                <InfoRow label="Full Name" value={application?.fullName} />
                <InfoRow label="Date of Birth" value={formatDate(application?.dateOfBirth)} />
                <InfoRow label="Annual Income" value={application?.annualIncome ? `$${application.annualIncome.toLocaleString()}` : '—'} />
                <InfoRow label="Phone" value={application?.phone} />
                <InfoRow label="Address" value={application?.address} />
                <InfoRow label="Statutory Check" value={application?.statutoryStatus} highlight />
                <InfoRow label="Submitted" value={formatDate(application?.createdAt)} />
              </dl>
            </div>

            {/* Documents */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <DocumentViewer documents={documents} />
            </div>
          </div>

          {/* Right Column — Verification + Decision (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Verification Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <VerificationCard verification={verification} />
            </div>

            {/* Decision Panel */}
            <DecisionPanel
              applicationId={id}
              currentStatus={application?.status}
              onDecision={handleDecision}
              submitting={submitting}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, highlight }) {
  return (
    <div className="flex justify-between items-start">
      <dt className="text-xs text-gray-500 flex-shrink-0">{label}</dt>
      <dd className={`text-sm font-medium text-right ml-4 ${highlight ? 'text-blue-700' : 'text-gray-900'}`}>
        {value || '—'}
      </dd>
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}
