// client/src/utils/formatters.js

/**
 * Format currency amount as USD
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format ISO date string into readable date (e.g. Oct 14, 2024)
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
};

/**
 * Calculate age from date of birth string (YYYY-MM-DD)
 */
export const calculateAge = (dobString) => {
  if (!dobString) return 0;
  const birthDate = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

/**
 * Format status string into human-friendly label
 */
export const formatStatus = (status) => {
  if (!status) return 'Unknown';
  const statusMap = {
    DRAFT: 'Draft Saved',
    SUBMITTED: 'Submitted',
    PASSED: 'Statutory Passed',
    STATUTORY_REJECTED: 'Statutory Ineligible',
    INCOMPLETE: 'Incomplete Data',
    AUTO_APPROVED: 'Auto Approved',
    PENDING_OFFICER_REVIEW: 'Pending Review',
    OFFICER_APPROVED: 'Approved by Officer',
    OFFICER_REJECTED: 'Rejected by Officer',
  };
  return statusMap[status] || status.replace(/_/g, ' ');
};

/**
 * Get color scheme classes for discrepancy severities
 */
export const getSeverityStyle = (severity) => {
  switch (severity?.toUpperCase()) {
    case 'HIGH':
      return {
        badge: 'bg-red-100 text-red-800 border-red-200',
        card: 'border-l-4 border-l-red-500 bg-red-50/40',
        text: 'text-red-700',
      };
    case 'MEDIUM':
      return {
        badge: 'bg-amber-100 text-amber-800 border-amber-200',
        card: 'border-l-4 border-l-amber-500 bg-amber-50/40',
        text: 'text-amber-700',
      };
    case 'LOW':
    default:
      return {
        badge: 'bg-blue-100 text-blue-800 border-blue-200',
        card: 'border-l-4 border-l-blue-500 bg-blue-50/40',
        text: 'text-blue-700',
      };
  }
};
