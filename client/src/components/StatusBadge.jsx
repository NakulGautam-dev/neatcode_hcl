// client/src/components/StatusBadge.jsx
import React from 'react';
import { formatStatus } from '../utils/formatters';

export const StatusBadge = ({ status, size = 'md' }) => {
  const getBadgeStyle = (val) => {
    switch (val) {
      case 'PASSED':
      case 'AUTO_APPROVED':
      case 'OFFICER_APPROVED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'STATUTORY_REJECTED':
      case 'OFFICER_REJECTED':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'PENDING_OFFICER_REVIEW':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'SUBMITTED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'DRAFT':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'INCOMPLETE':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-medium',
    lg: 'px-3 py-1.5 text-sm font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${getBadgeStyle(status)} ${
        sizeClasses[size] || sizeClasses.md
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70"></span>
      {formatStatus(status)}
    </span>
  );
};
