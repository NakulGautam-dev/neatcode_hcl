// client/src/components/DocumentViewer.jsx
import React from 'react';

export const DocumentViewer = ({ docType, title, extractedFields = {}, confidence = {}, originalFileName }) => {
  const isId = docType === 'ID_PROOF';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between pb-3 border-b border-slate-100 mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-sm ${
            isId ? 'bg-indigo-600' : 'bg-emerald-600'
          }`}>
            {isId ? 'ID' : 'INC'}
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">{title}</h4>
            <p className="text-xs text-slate-500 font-mono truncate max-w-[200px]">
              {originalFileName || (isId ? 'synthetic_national_id.pdf' : 'synthetic_salary_slip.pdf')}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded">
          Synthetic Scan
        </span>
      </div>

      {/* AI Structured Extraction Grid */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
          Gemini AI Structured Extractions
        </div>

        {Object.keys(extractedFields).length === 0 ? (
          <div className="p-3 bg-slate-50 rounded text-center text-xs text-slate-400 italic">
            Extraction pending or file not attached yet.
          </div>
        ) : (
          Object.entries(extractedFields).map(([key, val]) => {
            const conf = confidence[key];
            const confPercent = conf ? Math.round(conf * 100) : null;
            return (
              <div key={key} className="flex items-center justify-between text-xs py-1 px-2 bg-slate-50 rounded">
                <span className="text-slate-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-slate-800">{String(val || '—')}</span>
                  {confPercent !== null && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                        confPercent >= 90
                          ? 'bg-emerald-100 text-emerald-700'
                          : confPercent >= 75
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                      title={`AI Confidence Score: ${confPercent}%`}
                    >
                      {confPercent}%
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
