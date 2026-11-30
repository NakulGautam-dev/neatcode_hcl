const severityStyles = {
  HIGH: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    badgeBg: 'bg-red-100 text-red-700',
    icon: '🔴',
  },
  MEDIUM: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-800',
    badgeBg: 'bg-yellow-100 text-yellow-700',
    icon: '🟡',
  },
  LOW: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    badgeBg: 'bg-green-100 text-green-700',
    icon: '🟢',
  },
};

/**
 * Reusable card component for displaying a single discrepancy flag.
 * Used in both officer review and citizen feedback views.
 */
export default function DiscrepancyCard({ discrepancy }) {
  if (!discrepancy) return null;

  const { field, severity = 'LOW', description, evidence } = discrepancy;
  const style = severityStyles[severity] || severityStyles.LOW;

  return (
    <div className={`rounded-lg border ${style.border} ${style.bg} p-4 transition-shadow hover:shadow-sm`}>
      <div className="flex items-start gap-3">
        <span className="text-lg flex-shrink-0 mt-0.5">{style.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-sm font-semibold ${style.text} capitalize`}>
              {field?.replace(/_/g, ' ') || 'Unknown Field'}
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${style.badgeBg}`}>
              {severity}
            </span>
          </div>
          {description && (
            <p className="text-sm text-gray-700 leading-relaxed">{description}</p>
          )}
          {evidence && (
            <div className="mt-2 bg-white/60 border border-gray-200 rounded px-3 py-1.5">
              <p className="text-xs text-gray-500 font-mono break-all">
                <span className="font-semibold text-gray-600">Evidence:</span> {evidence}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
