import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppContext } from "./UseAppContext";

import { CATEGORIES_ENDPOINTS } from "@/api/utils/endpoints";

// Query keys for categories
export const categoryKeys = {
    all: ["categories"],
    lists: () => [...categoryKeys.all, "list"],
    list: (moduleId) => [...categoryKeys.lists(), { moduleId }],
};

// Hook to fetch categories by module
export const useCategories = (moduleId) => {
    const { axios } = useAppContext();

    return useQuery({
        queryKey: categoryKeys.list(moduleId),
        queryFn: async () => {
            const res = await axios.get(`${CATEGORIES_ENDPOINTS.FETCH_CATEGORIES}/${moduleId}`);
            if (res.status !== 200) {
                throw new Error(data.message || "Failed to load categories");
            }
            return res.data;
        },
        staleTime: 5 * 60 * 1000,
        cacheTime: 15 * 60 * 1000,
        retry: 1,
        onError: (error) => {
            toast.error(error.response?.data?.message || error.message || "Failed to load categories");
        },
    });
};
