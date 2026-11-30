import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import officerApi from '../services/officerApi';
import DocumentViewer from '../components/DocumentViewer';

export default function DocumentReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [docsRes, verRes] = await Promise.allSettled([
          officerApi.getDocuments(id),
          officerApi.getVerification(id),
        ]);
        if (docsRes.status === 'fulfilled') {
          setDocuments(docsRes.value.data?.documents || docsRes.value.data || []);
        }
        if (verRes.status === 'fulfilled') {
          setVerification(verRes.value.data?.verification || verRes.value.data || null);
        }
      } catch (err) {
        console.error('Failed to load document review:', err);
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

  const extractedData = verification?.extractedData;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(`/officer/applications/${id}`)}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 mb-6"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Application Review
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">Document Review</h1>
        <p className="text-sm text-gray-500 mb-8">
          Side-by-side comparison of uploaded documents and AI-extracted data
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Documents */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">
              Uploaded Documents
            </h3>
            <DocumentViewer documents={documents} />
          </div>

          {/* Extracted Data */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">
              AI Extracted Fields
            </h3>
            {extractedData ? (
              <div className="space-y-6">
                {extractedData.idDocument && (
                  <FieldTable title="🪪 National ID" data={extractedData.idDocument} />
                )}
                {extractedData.incomeDocument && (
                  <FieldTable title="📄 Income Certificate" data={extractedData.incomeDocument} />
                )}
              </div>
            ) : (
              <p className="text-gray-400 text-sm text-center py-8">
                No extraction data available. Documents may not have been verified yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FieldTable({ title, data }) {
  const fields = [
    { key: 'fullName', label: 'Full Name' },
    { key: 'dateOfBirth', label: 'Date of Birth' },
    { key: 'idNumber', label: 'ID Number' },
    { key: 'statedIncome', label: 'Stated Income' },
    { key: 'issueDate', label: 'Issue Date' },
    { key: 'expiryDate', label: 'Expiry Date' },
  ];

  return (
    <div>
      <h4 className="text-sm font-medium text-gray-800 mb-2">{title}</h4>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-2 text-xs font-semibold text-gray-500">Field</th>
            <th className="text-left py-2 text-xs font-semibold text-gray-500">Value</th>
            <th className="text-right py-2 text-xs font-semibold text-gray-500">Confidence</th>
          </tr>
        </thead>
        <tbody>
          {fields.map(({ key, label }) => {
            const value = data[key];
            if (value === undefined) return null;
            const confidence = data.confidence?.[key];
            return (
              <tr key={key} className="border-b border-gray-100">
                <td className="py-2 text-gray-600">{label}</td>
                <td className="py-2 font-medium text-gray-900">
                  {value !== null
                    ? typeof value === 'number'
                      ? `$${value.toLocaleString()}`
                      : String(value)
                    : <span className="text-red-400 italic">null</span>
                  }
                </td>
                <td className="py-2 text-right">
                  {confidence !== undefined ? (
                    <span className={`font-mono text-xs font-bold ${
                      confidence >= 0.9 ? 'text-green-600' : confidence >= 0.75 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {(confidence * 100).toFixed(0)}%
                    </span>
                  ) : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
