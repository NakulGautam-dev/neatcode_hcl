
export const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export const formatDateTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

export const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "N/A";

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount);
};

export const calculateAge = (dob) => {
    if (!dob) return null;

    const birthDate = new Date(dob);
    if (Number.isNaN(birthDate.getTime())) return null;

    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference =
        today.getMonth() - birthDate.getMonth();

    if (
        monthDifference < 0 ||
        (monthDifference === 0 &&
            today.getDate() < birthDate.getDate())
    ) {
        age--;
    }

    return age;
};

export const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

export const getStatusColor = (status) => {
    const colors = {
        DRAFT: "gray",
        SUBMITTED: "blue",
        AUTO_APPROVED: "green",
        PENDING_OFFICER_REVIEW: "yellow",
        OFFICER_APPROVED: "green",
        OFFICER_REJECTED: "red",
        STATUTORY_REJECTED: "red",
    };

    return colors[status] || "gray";
};

export const getSeverityColor = (severity) => {
    const colors = {
        LOW: "blue",
        MEDIUM: "yellow",
        HIGH: "red",
    };

    return colors[severity] || "gray";
};

export const formatRiskScore = (score) => {
    if (score === null || score === undefined) return "N/A";

    return `${(score * 100).toFixed(1)}%`;
};

export const formatFileSize = (bytes) => {
    if (bytes === null || bytes === undefined) return "N/A";

    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const getFileExtension = (filename) => {
    if (!filename) return "";

    return filename.split(".").pop().toLowerCase();
};
