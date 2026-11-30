
import api from "./api";

const authService = {
    register: async (userData) => {
        const response = await api.post("/auth/register", userData);
        return response.data.data;
    },

    login: async (credentials) => {
        const response = await api.post("/auth/login", credentials);
        return response.data.data;
    },

    logout: async () => {
        const response = await api.post("/auth/logout");
        return response.data;
    },

    getCurrentUser: async () => {
        const response = await api.get("/auth/me");
        return response.data.data;
    },
};

export default authService;
