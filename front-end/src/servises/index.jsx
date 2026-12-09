import axios from "axios";
import { getToken, clearToken, notifyAuthExpired } from "./tokenStorage";

const Api = axios.create({
    baseURL: `http://localhost:8443/`
});

Api.interceptors.request.use((config) => {
    const token = getToken();
    if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

Api.interceptors.response.use(
    (response) => response,
    (error) => {
        const eLogin = error.config?.url?.includes("/api/users/login");
        const eBasic = String(error.config?.headers?.Authorization || "").startsWith("Basic");

        if (error.response?.status === 401 && !eLogin && !eBasic && getToken()) {
            clearToken();
            notifyAuthExpired();
        }

        return Promise.reject(error);
    }
);

export default Api;