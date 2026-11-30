const severityConfig = {
  HIGH: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    icon: '🔴',
    label: 'High',
    labelBg: 'bg-red-100 text-red-700',
  },
  MEDIUM: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    icon: '🟡',
    label: 'Medium',
    labelBg: 'bg-yellow-100 text-yellow-700',
  },
  LOW: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    icon: '🟢',
    label: 'Low',
    labelBg: 'bg-green-100 text-green-700',
  },
};

export default function VerificationCard({ verification }) {
  if (!verification) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
        <p className="text-gray-400 text-sm">No verification data available yet.</p>
      </div>
    );
  }

  const {
    riskScore = 0,
    recommendation,
    discrepancies = [],
    extractedData,
    plainLanguageExplanation,
    officerBriefing,
    fallbackUsed,
  } = verification;

  const riskPercent = (riskScore * 100).toFixed(0);
  const riskLevel = riskScore >= 0.7 ? 'HIGH' : riskScore >= 0.3 ? 'MEDIUM' : 'LOW';
  const riskColor = riskScore >= 0.7 ? 'red' : riskScore >= 0.3 ? 'yellow' : 'green';

  return (
    <div className="space-y-5">
      {/* Risk Score Header */}
      <div className={`rounded-xl border-2 border-${riskColor}-200 bg-${riskColor}-50 p-5`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
              AI Risk Assessment
            </p>
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl font-bold text-${riskColor}-700`}>{riskPercent}%</span>
              <span className={`text-sm font-semibold text-${riskColor}-600`}>
                {riskLevel} RISK
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 mb-1">AI Recommendation</p>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold
              ${recommendation === 'AUTO_APPROVE'
                ? 'bg-green-100 text-green-700'
                : recommendation === 'REJECT'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-yellow-100 text-yellow-700'
              }`}
            >
              {recommendation === 'AUTO_APPROVE'
                ? '✓ Auto Approve'
                : recommendation === 'REJECT'
                  ? '✕ Reject'
                  : '👁 Manual Review'}
            </span>
          </div>
        </div>
        {/* Risk bar */}
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full bg-${riskColor}-500 transition-all duration-500`}
              style={{ width: `${riskPercent}%` }}
            />
          </div>
        </div>
        {fallbackUsed && (
          <p className="mt-2 text-xs text-orange-600 font-medium">
            ⚠ AI fallback engine was used (Gemini API unavailable)
          </p>
        )}
      </div>

      {/* Officer AI Briefing */}
      {officerBriefing && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h4 className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2">
            🤖 AI Executive Briefing
          </h4>
          <p className="text-sm text-blue-900 leading-relaxed">{officerBriefing}</p>
        </div>
      )}

      {/* Discrepancies */}
      {discrepancies.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">
            Discrepancies Detected ({discrepancies.length})
          </h4>
          <div className="space-y-3">
            {discrepancies.map((disc, idx) => {
              const severity = severityConfig[disc.severity] || severityConfig.LOW;
              return (
                <div
                  key={idx}
                  className={`rounded-lg border ${severity.border} ${severity.bg} p-4`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-lg mt-0.5">{severity.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-gray-800 capitalize">
                          {disc.field?.replace(/_/g, ' ') || 'Field'}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${severity.labelBg}`}>
                          {severity.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{disc.description}</p>
                      {disc.evidence && (
                        <p className="mt-1 text-xs text-gray-500 font-mono bg-white/60 px-2 py-1 rounded">
                          Evidence: {disc.evidence}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {discrepancies.length === 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-sm text-green-700 font-medium">✓ No discrepancies detected</p>
        </div>
      )}

      {/* Extracted Data Side-by-Side */}
      {extractedData && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">
            AI Extracted Document Data
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {extractedData.idDocument && (
              <ExtractedFieldCard
                title="National ID Extraction"
                icon="🪪"
                data={extractedData.idDocument}
              />
            )}
            {extractedData.incomeDocument && (
              <ExtractedFieldCard
                title="Income Certificate Extraction"
                icon="📄"
                data={extractedData.incomeDocument}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ExtractedFieldCard({ title, icon, data }) {
  const fields = [
    { key: 'fullName', label: 'Full Name' },
    { key: 'dateOfBirth', label: 'Date of Birth' },
    { key: 'idNumber', label: 'ID Number' },
    { key: 'statedIncome', label: 'Stated Income' },
    { key: 'issueDate', label: 'Issue Date' },
    { key: 'expiryDate', label: 'Expiry Date' },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h5 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-3">
        {icon} {title}
      </h5>
      <dl className="space-y-2">
        {fields.map(({ key, label }) => {
          const value = data[key];
          if (value === undefined) return null;
          const confidence = data.confidence?.[key];
          return (
            <div key={key} className="flex justify-between items-center">
              <dt className="text-xs text-gray-500">{label}</dt>
              <dd className="text-sm font-medium text-gray-900 text-right">
                {value !== null && value !== undefined
                  ? typeof value === 'number'
                    ? `$${value.toLocaleString()}`
                    : String(value)
                  : '—'
                }
                {confidence !== undefined && (
                  <span className={`ml-1 text-xs ${confidence >= 0.9 ? 'text-green-500' : confidence >= 0.75 ? 'text-yellow-500' : 'text-red-500'}`}>
                    ({(confidence * 100).toFixed(0)}%)
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
