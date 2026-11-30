// client/src/hooks/useApplication.js
import { useState, useCallback } from 'react';
import { applicationService } from '../services/applicationService';

export const useApplication = () => {
  const [applications, setApplications] = useState([]);
  const [activeApplication, setActiveApplication] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetch all applications for the current citizen/portal
   */
  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await applicationService.listApplications();
      setApplications(data || []);
      return data;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetch single application by tracking ID
   */
  const loadApplication = useCallback(async (trackingId) => {
    setLoading(true);
    setError(null);
    try {
      const data = await applicationService.getApplication(trackingId);
      setActiveApplication(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Submit new application with statutory eligibility evaluation
   */
  const submitApplication = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await applicationService.createApplication(formData);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Instant deterministic eligibility evaluation in the frontend
   * Matches Module 6 / Section E specification
   */
  const evaluateClientEligibility = (age, annualIncome) => {
    const reasons = [];
    if (age === null || age === undefined || isNaN(age)) {
      return {
        passed: false,
        status: 'INCOMPLETE',
        reasons: ['Age must be provided to evaluate eligibility.'],
      };
    }
    if (annualIncome === null || annualIncome === undefined || isNaN(annualIncome)) {
      return {
        passed: false,
        status: 'INCOMPLETE',
        reasons: ['Household annual income is required.'],
      };
    }

    if (age < 18) {
      reasons.push('Applicant must be at least 18 years of age (Statutory Rule 1).');
    }
    if (annualIncome > 35000) {
      reasons.push('Household income cannot exceed $35,000/year for this welfare scheme (Statutory Rule 2).');
    }

    return {
      passed: reasons.length === 0,
      status: reasons.length === 0 ? 'PASSED' : 'STATUTORY_REJECTED',
      reasons,
    };
  };

  return {
    applications,
    activeApplication,
    loading,
    error,
    loadApplications,
    loadApplication,
    submitApplication,
    evaluateClientEligibility,
  };
};
