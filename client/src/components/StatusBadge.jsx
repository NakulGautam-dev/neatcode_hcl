// client/src/components/StatusBadge.jsx
import React from 'react';

export default function StatusBadge({ status, riskScore }) {
  const configs = {
    AUTO_APPROVED: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
      label: 'Auto-Approved',
    },
    OFFICER_APPROVED: {
      bg: 'bg-teal-50 text-teal-700 border-teal-200',
      dot: 'bg-teal-500',
      label: 'Officer Approved',
    },
    PENDING_OFFICER_REVIEW: {
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
      label: 'Pending Officer Review',
    },
    STATUTORY_REJECTED: {
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      dot: 'bg-rose-500',
      label: 'Statutory Ineligible',
    },
    OFFICER_REJECTED: {
      bg: 'bg-red-50 text-red-700 border-red-200',
      dot: 'bg-red-500',
      label: 'Officer Rejected',
    },
    SUBMITTED: {
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      dot: 'bg-blue-500',
      label: 'Submitted (Awaiting AI)',
    },
  };

  const config = configs[status] || {
    bg: 'bg-slate-50 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
    label: status || 'Unknown',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
      {riskScore !== undefined && riskScore !== null && (
        <span className="ml-1 opacity-80 font-normal">
          (Risk: {(riskScore * 100).toFixed(0)}%)
        </span>
      )}
    </span>
  );
}
