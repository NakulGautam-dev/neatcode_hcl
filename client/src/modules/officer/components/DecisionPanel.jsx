import { useState } from 'react';

export default function DecisionPanel({ applicationId, currentStatus, onDecision, submitting }) {
  const [decision, setDecision] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  const isActionable = currentStatus === 'PENDING_OFFICER_REVIEW';
  const isDecided = ['OFFICER_APPROVED', 'OFFICER_REJECTED'].includes(currentStatus);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!decision) {
      setError('Please select a decision (Approve or Reject).');
      return;
    }
    if (!remarks.trim()) {
      setError('Remarks are mandatory for audit compliance.');
      return;
    }
    if (remarks.trim().length < 10) {
      setError('Please provide more detailed remarks (at least 10 characters).');
      return;
    }

    onDecision({ decision, remarks: remarks.trim() });
  };

  if (isDecided) {
    return (
      <div className={`rounded-xl border-2 p-6 ${
        currentStatus === 'OFFICER_APPROVED'
          ? 'border-green-300 bg-green-50'
          : 'border-red-300 bg-red-50'
      }`}>
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">
            {currentStatus === 'OFFICER_APPROVED' ? '✅' : '❌'}
          </span>
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              {currentStatus === 'OFFICER_APPROVED' ? 'Application Approved' : 'Application Rejected'}
            </h3>
            <p className="text-sm text-gray-600">
              This application has already been reviewed and a final decision recorded.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isActionable) {
    return (
      <div className="rounded-xl border-2 border-gray-200 bg-gray-50 p-6 text-center">
        <p className="text-gray-500 text-sm">
          This application is not currently pending officer review. Status: <strong>{currentStatus}</strong>
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border-2 border-blue-200 bg-white p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-1">Officer Decision</h3>
      <p className="text-sm text-gray-500 mb-5">
        Review the evidence above and make your authoritative determination. Remarks are mandatory for audit compliance.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Decision Buttons */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Your Decision <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDecision('OFFICER_APPROVED')}
              className={`flex items-center justify-center gap-2 px-4 py-4 rounded-xl border-2 font-semibold text-sm transition-all
                ${decision === 'OFFICER_APPROVED'
                  ? 'border-green-500 bg-green-50 text-green-700 shadow-md ring-2 ring-green-200'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:bg-green-50'
                }`}
            >
              <span className="text-xl">✅</span>
              Approve Application
            </button>
            <button
              type="button"
              onClick={() => setDecision('OFFICER_REJECTED')}
              className={`flex items-center justify-center gap-2 px-4 py-4 rounded-xl border-2 font-semibold text-sm transition-all
                ${decision === 'OFFICER_REJECTED'
                  ? 'border-red-500 bg-red-50 text-red-700 shadow-md ring-2 ring-red-200'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-red-300 hover:bg-red-50'
                }`}
            >
              <span className="text-xl">❌</span>
              Reject Application
            </button>
          </div>
        </div>

        {/* Remarks */}
        <div>
          <label htmlFor="remarks" className="block text-sm font-semibold text-gray-700 mb-2">
            Justification Remarks <span className="text-red-500">*</span>
          </label>
          <textarea
            id="remarks"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={4}
            placeholder="Provide detailed justification for your decision (mandatory for audit trail)…"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          />
          <p className="mt-1 text-xs text-gray-400">
            {remarks.length} characters • Minimum 10 required
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting || !decision || !remarks.trim()}
          className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all
            ${submitting || !decision || !remarks.trim()
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : decision === 'OFFICER_APPROVED'
                ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-200'
                : 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200'
            }`}
        >
          {submitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              Submitting Decision…
            </>
          ) : (
            <>
              Submit Final Decision
            </>
          )}
        </button>
      </form>
    </div>
  );
}
