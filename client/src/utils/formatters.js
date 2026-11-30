/**
 * Format a date string into human-readable format.
 * @param {string|Date} dateStr
 * @param {object} [options]
 * @returns {string}
 */
export function formatDate(dateStr, options = {}) {
  if (!dateStr) return '—';
  const defaults = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateStr).toLocaleDateString('en-US', { ...defaults, ...options });
}

/**
 * Format a date string into date + time.
 */
export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/**
 * Format currency (USD).
 */
export function formatCurrency(amount) {
  if (amount === null || amount === undefined) return '—';
  return `$${Number(amount).toLocaleString('en-US')}`;
}

/**
 * Compute risk level string from a 0–1 risk score.
 */
export function getRiskLevel(score) {
  if (score >= 0.7) return 'HIGH';
  if (score >= 0.3) return 'MEDIUM';
  return 'LOW';
}

/**
 * Get risk level color classes for Tailwind.
 */
export function getRiskColor(score) {
  const level = getRiskLevel(score);
  const map = {
    HIGH: { text: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', badge: 'bg-red-100 text-red-700' },
    MEDIUM: { text: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', badge: 'bg-yellow-100 text-yellow-700' },
    LOW: { text: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', badge: 'bg-green-100 text-green-700' },
  };
  return map[level];
}

/**
 * Truncate text to a max length.
 */
export function truncate(str, maxLen = 50) {
  if (!str) return '';
  return str.length > maxLen ? str.slice(0, maxLen) + '…' : str;
}

/**
 * Capitalize first letter.
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Convert status enum to human-readable label.
 */
export function statusLabel(status) {
  const map = {
    DRAFT: 'Draft',
    SUBMITTED: 'Submitted',
    AUTO_APPROVED: 'Auto Approved',
    PENDING_OFFICER_REVIEW: 'Pending Review',
    OFFICER_APPROVED: 'Approved',
    OFFICER_REJECTED: 'Rejected',
    STATUTORY_REJECTED: 'Statutory Rejected',
  };
  return map[status] || status;
}
