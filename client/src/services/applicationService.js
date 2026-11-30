
import api from "./api";

const applicationService = {
    // Get all applications of logged-in citizen
    getApplications: async (params = {}) => {
        const response = await api.get("/applications", { params });
        return response.data.data;
    },

    // Get application by ID
    getApplicationById: async (id) => {
        const response = await api.get(`/applications/${id}`);
        return response.data.data;
    },

    // Create new application
    createApplication: async (applicationData) => {
        const response = await api.post(
            "/applications",
            applicationData
        );

        return response.data.data;
    },

    // Update application
    updateApplication: async (id, updatedData) => {
        const response = await api.put(
            `/applications/${id}`,
            updatedData
        );

        return response.data.data;
    },

    // Upload ID and income certificate
    uploadDocuments: async (id, documents) => {
        const results = await Promise.all(
            documents.map(async (document) => {
                const formData = new FormData();

                formData.append("docType", document.docType);
                formData.append("file", document.file);

                const response = await api.post(
                    `/applications/${id}/documents`,
                    formData
                );

                return response.data.data;
            })
        );

        return results;
    },

    // Get uploaded documents
    getDocuments: async (id) => {
        const response = await api.get(
            `/applications/${id}/documents`
        );

        return response.data.data;
    },

    // Trigger AI verification
    verifyApplication: async (id) => {
        const response = await api.post(
            `/applications/${id}/verify`
        );

        return response.data.data;
    },

    // Get verification results
    getVerification: async (id) => {
        const response = await api.get(
            `/applications/${id}/verification`
        );

        return response.data.data;
    },
};

export default applicationService;
