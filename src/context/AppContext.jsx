import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

import { axiosInstance } from "../api/axiosSetup/axiosInstance.js";
import { tokenService } from "../api/utils/tokenService.js";
import { LOCATION_ENDPOINTS } from "../api/utils/endpoints.js";

// Create Global Context
export const AppContext = createContext(undefined);

// Global Context Provider
export const AppContextProvider = ({ children }) => {
    const navigate = useNavigate();

    // State variables
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [location, setLocation] = useState({
        states: [],
        districts: [],
        constituencies: [],
    });

    // Save User (to state + sessionStorage)
    const saveUser = (userData) => {
        const { access_token, refresh_token, ...profile } = userData;
        setUser(profile);
        tokenService.setAccessToken(access_token);
        tokenService.setRefreshToken(refresh_token);
        sessionStorage.setItem("userProfile", JSON.stringify(profile));
    };

    const logout = async () => {
        try {
            await axiosInstance.post("/api/v0/auth/logout", {
                token: tokenService.getRefreshToken(),
            });
        } catch {}
        tokenService.clearTokens();
        delete axiosInstance.defaults.headers.common["Authorization"];
        setUser(null);
        navigate("/login", { replace: true });
        toast.success("Logged out successfully");
    };

    // Restore User from sessionStorage
    useEffect(() => {
        const restoreUser = () => {
            const storedUser = sessionStorage.getItem("userProfile");
            const accessToken = sessionStorage.getItem("accessToken") || null;
            const refreshToken = sessionStorage.getItem("refreshToken") || null;

            if (accessToken && refreshToken && storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                } catch {
                    setUser(null);
                }
            } else {
                setUser(null);
            }

            setLoading(false);
        };
        restoreUser();
    }, []);

    // Fetch Locations
    const fetchLocations = async () => {
        try {
            const urls = [LOCATION_ENDPOINTS.STATES, LOCATION_ENDPOINTS.DISTRICS, LOCATION_ENDPOINTS.CONSTITUENCIES];

            // Wait for all API calls to finish
            const responses = await Promise.all(urls.map((url) => axiosInstance.get(url)));

            // Each response has data in .data
            const [statesRes, districtsRes, constituenciesRes] = responses;

            // Update state only if all responses are successful
            if (statesRes.data.status === "success") {
                setLocation((prev) => ({ ...prev, states: statesRes.data.data }));
            }
            if (districtsRes.data.status === "success") {
                setLocation((prev) => ({ ...prev, districts: districtsRes.data.data }));
            }
            if (constituenciesRes.data.status === "success") {
                setLocation((prev) => ({ ...prev, constituencies: constituenciesRes.data.data }));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to fetch locations");
        }
    };

    // Auto-fetch locations when user is set
    useEffect(() => {
        if (user) {
            fetchLocations();
        }
    }, [user]);

    // Context Value
    const value = {
        user,
        loading,
        axios: axiosInstance,
        saveUser,
        logout,
        location,
        setLocation,
        fetchLocations,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
