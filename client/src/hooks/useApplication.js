
import { useCallback, useState } from "react";
import applicationService from "../services/applicationService";

const useApplication = () => {
    const [applications, setApplications] = useState([]);
    const [application, setApplication] = useState(null);
    const [verification, setVerification] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleRequest = async (request) => {
        setLoading(true);
        setError(null);

        try {
            return await request();
        } catch (err) {
            const message =
                err.response?.data?.error?.message ||
                err.response?.data?.message ||
                err.message ||
                "Something went wrong";

            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const fetchApplications = useCallback(async (params = {}) => {
        return handleRequest(async () => {
            const data = await applicationService.getApplications(params);
            setApplications(data);
            return data;
        });
    }, []);

    const fetchApplication = useCallback(async (id) => {
        return handleRequest(async () => {
            const data = await applicationService.getApplicationById(id);
            setApplication(data);
            return data;
        });
    }, []);

    const createApplication = async (formData) => {
        return handleRequest(async () => {
            const data = await applicationService.createApplication(formData);

            setApplications((prev) => [data, ...prev]);
            setApplication(data);

            return data;
        });
    };

    const updateApplication = async (id, updatedData) => {
        return handleRequest(async () => {
            const data = await applicationService.updateApplication(
                id,
                updatedData
            );

            setApplication(data);

            setApplications((prev) =>
                prev.map((item) =>
                    item._id === id ? data : item
                )
            );

            return data;
        });
    };

    const uploadDocuments = async (id, documents) => {
        return handleRequest(async () => {
            return await applicationService.uploadDocuments(id, documents);
        });
    };

    const verifyApplication = async (id) => {
        return handleRequest(async () => {
            const data = await applicationService.verifyApplication(id);
            setVerification(data);
            return data;
        });
    };

    const fetchVerification = async (id) => {
        return handleRequest(async () => {
            const data = await applicationService.getVerification(id);
            setVerification(data);
            return data;
        });
    };

    const resetApplicationState = () => {
        setApplication(null);
        setVerification(null);
        setError(null);
    };

    return {
        applications,
        application,
        verification,
        loading,
        error,

        fetchApplications,
        fetchApplication,
        createApplication,
        updateApplication,
        uploadDocuments,
        verifyApplication,
        fetchVerification,
        resetApplicationState,
    };
};

export default useApplication;
