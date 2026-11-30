import { useState } from 'react';

export default function DocumentViewer({ documents }) {
  const [selectedDoc, setSelectedDoc] = useState(null);

  if (!documents?.length) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
        <p className="text-gray-400 text-sm">No documents uploaded for this application.</p>
      </div>
    );
  }

  const docTypeLabels = {
    ID_PROOF: { label: 'National ID', icon: '🪪', color: 'blue' },
    INCOME_CERT: { label: 'Income Certificate', icon: '📄', color: 'green' },
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
        Uploaded Documents
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {documents.map((doc) => {
          const config = docTypeLabels[doc.docType] || { label: doc.docType, icon: '📎', color: 'gray' };
          const isSelected = selectedDoc?._id === doc._id;

          return (
            <button
              key={doc._id}
              onClick={() => setSelectedDoc(isSelected ? null : doc)}
              className={`flex items-center gap-3 p-4 rounded-lg border-2 transition-all text-left
                ${isSelected
                  ? `border-${config.color}-500 bg-${config.color}-50`
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                }`}
            >
              <span className="text-2xl">{config.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">{config.label}</p>
                <p className="text-xs text-gray-500 truncate">
                  {doc.originalFileName || 'document'}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {doc.mimeType} • {doc.fileSize ? `${(doc.fileSize / 1024).toFixed(1)} KB` : '—'}
                </p>
              </div>
              <svg
                className={`w-5 h-5 transition-transform ${isSelected ? 'rotate-90 text-blue-600' : 'text-gray-400'}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          );
        })}
      </div>

      {/* Document Preview Panel */}
      {selectedDoc && (
        <div className="mt-4 bg-gray-900 rounded-xl p-4 border border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-200">
              {docTypeLabels[selectedDoc.docType]?.label || selectedDoc.docType} — Preview
            </p>
            <button
              onClick={() => setSelectedDoc(null)}
              className="text-gray-400 hover:text-white text-xs"
            >
              Close ✕
            </button>
          </div>
          {selectedDoc.mimeType?.startsWith('image/') ? (
            <img
              src={`/api/v1/documents/${selectedDoc._id}/file`}
              alt={selectedDoc.originalFileName}
              className="max-w-full max-h-96 rounded-lg mx-auto object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div className="hidden flex-col items-center justify-center h-48 text-gray-400">
            <svg className="w-12 h-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm">Preview not available for this file type.</p>
            <p className="text-xs mt-1">File: {selectedDoc.originalFileName}</p>
          </div>
        </div>
      )}
    </div>
  );
}
