import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppContext } from "@/hooks/UseAppContext";

export const adminKeys = {
    all: ["admins"],
    lists: () => [...adminKeys.all, "list"],
    list: (filters, page, limit) => [...adminKeys.lists(), { ...filters, page, limit }],
    details: () => [...adminKeys.all, "detail"],
    detail: (id) => [...adminKeys.details(), id],
};

export const useAdmins = (filters = {}, page = 1, limit = 10) => {
    const { axios } = useAppContext();

    return useQuery({
        queryKey: adminKeys.list(filters, page, limit),
        queryFn: async () => {
            const params = new URLSearchParams();

            // Add pagination parameters
            params.append("page", page);
            params.append("limit", limit);

            // Add filters
            if (filters.role) {
                params.append("principal_type", filters.role);
            }

            Object.entries(filters).forEach(([key, value]) => {
                if (value && key !== "role" && value !== "") {
                    params.append(key, value);
                }
            });

            const { data } = await axios.get(`/api/v0/principal/all_principal?${params.toString()}`);

            if (data.status !== "success") {
                throw new Error(data.message || "Failed to fetch admins");
            }

            return data.data;
        },
        staleTime: 2 * 60 * 1000,
        cacheTime: 10 * 60 * 1000,
        onError: (error) => {
            toast.error(error.response?.data?.message || error.message || "Failed to fetch admins");
        },
        keepPreviousData: true,
    });
};

export const useDeleteAdmin = () => {
    const { axios } = useAppContext();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (adminId) => {
            const { data } = await axios.delete(`/api/v0/principal/${adminId}`);

            if (data.status !== "success") {
                throw new Error(data.message || "Failed to delete admin");
            }

            return data;
        },
        onSuccess: () => {
            toast.success("Admin deleted successfully");
            queryClient.invalidateQueries({ queryKey: adminKeys.lists() });
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || error.message || "Failed to delete admin");
        },
    });
};
