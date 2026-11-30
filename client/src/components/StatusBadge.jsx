const statusConfig = {
  DRAFT: { label: 'Draft', bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400' },
  SUBMITTED: { label: 'Submitted', bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  AUTO_APPROVED: { label: 'Auto Approved', bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' },
  PENDING_OFFICER_REVIEW: { label: 'Pending Review', bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  OFFICER_APPROVED: { label: 'Approved', bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  OFFICER_REJECTED: { label: 'Rejected', bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
  STATUTORY_REJECTED: { label: 'Statutory Rejected', bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.DRAFT;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
