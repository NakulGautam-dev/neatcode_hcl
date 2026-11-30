// client/src/components/DiscrepancyCard.jsx
import React from 'react';
import { getSeverityStyle } from '../utils/formatters';

export const DiscrepancyCard = ({ discrepancy }) => {
  const { field, severity, description, evidence, recommendation } = discrepancy;
  const style = getSeverityStyle(severity);

  return (
    <div className={`p-4 rounded-lg border border-slate-200 shadow-sm ${style.card}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-slate-900 text-sm capitalize">
            {field ? field.replace(/([A-Z])/g, ' $1').toLowerCase() : 'Discrepancy Flag'}
          </span>
        </div>
        <span className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider border ${style.badge}`}>
          {severity || 'LOW'} Severity
        </span>
      </div>

      <p className="text-sm text-slate-700 mb-2 leading-relaxed">{description}</p>

      {evidence && (
        <div className="bg-white/80 p-2.5 rounded border border-slate-200/80 text-xs text-slate-600 mb-2 font-mono">
          <span className="font-bold text-slate-700 block mb-0.5 not-mono">Detected Evidence:</span>
          {evidence}
        </div>
      )}

      {recommendation && (
        <p className="text-xs text-slate-600 italic">
          <span className="font-semibold not-italic text-slate-700">Action Recommended: </span>
          {recommendation}
        </p>
      )}
    </div>
  );
};
