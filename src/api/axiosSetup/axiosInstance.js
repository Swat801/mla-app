import axios from "axios";

import { tokenService } from "../utils/tokenService";
import { refreshLogic } from "./refreshLogic";

export const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
    withCredentials: true,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json",
    },
});

axiosInstance.interceptors.request.use(
    (config) => {
        const token = tokenService.getAccessToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status !== 401 || originalRequest._retry) {
            return Promise.reject(error);
        }

        if (originalRequest.url?.includes("/auth/login") || originalRequest.url?.includes("/auth/register")) {
            return Promise.reject(error);
        }

        if (refreshLogic.isRefreshing()) {
            return new Promise((resolve, reject) => {
                refreshLogic.addToWaiting({ resolve, reject });
            })
                .then((token) => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return axiosInstance(originalRequest);
                })
                .catch((err) => {
                    return Promise.reject(err);
                });
        }

        originalRequest._retry = true;
        refreshLogic.setRefreshing(true);

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/v0/auth/refresh-token`,
                {},
                {
                    withCredentials: true,
                    timeout: 10000,
                    headers: {
                        Authorization: `Bearer ${tokenService.getRefreshToken}`,
                    },
                }
            );

            const newAccessToken = response.data?.data?.access_token || null;

            if (!newAccessToken) {
                throw new Error("No access token received from refresh endpoint");
            }

            tokenService.setAccessToken(newAccessToken);
            refreshLogic.processWaiting(newAccessToken);

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return axiosInstance(originalRequest);
        } catch (refreshError) {
            refreshLogic.clearWaiting(refreshError);
            tokenService.clearTokens();

            setTimeout(() => {
                if (!window.location.pathname.includes("/login")) {
                    window.location.href = "/login";
                }
            }, 100);

            return Promise.reject(refreshError);
        } finally {
            refreshLogic.setRefreshing(false);
        }
    }
);
