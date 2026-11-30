import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * Custom hook for fetching and managing a single application's data.
 * Used across citizen and officer views.
 */
export default function useApplication(applicationId) {
  const [application, setApplication] = useState(null);
  const [verification, setVerification] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchApplication = useCallback(async () => {
    if (!applicationId) return;
    setLoading(true);
    setError(null);

    try {
      const appRes = await api.get(`/applications/${applicationId}`);
      const appData = appRes.data?.data?.application || appRes.data?.data || appRes.data;
      setApplication(appData);

      // Fetch verification
      try {
        const verRes = await api.get(`/applications/${applicationId}/verification`);
        setVerification(verRes.data?.data?.verification || verRes.data?.data || null);
      } catch {
        setVerification(null);
      }

      // Fetch documents
      try {
        const docsRes = await api.get(`/applications/${applicationId}/documents`);
        setDocuments(docsRes.data?.data?.documents || docsRes.data?.data || []);
      } catch {
        setDocuments([]);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load application.');
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  return {
    application,
    verification,
    documents,
    loading,
    error,
    refetch: fetchApplication,
  };
}
