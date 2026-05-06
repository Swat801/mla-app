import { useAppContext } from "./UseAppContext";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { BOOTH_ENDPOINTS } from "@/api/utils/endpoints.js";

export const boothKeys = {
    all: ["booths"],
    lists: () => [...boothKeys.all, "list"],
    list: (constituencyId) => [...boothKeys.lists(), { constituencyId }],
};

// Hook to fetch boooths by constituency
export const useBooths = (constituencyId, enableStatus = true) => {
    const { axios } = useAppContext();

    return useQuery({
        queryKey: boothKeys.list(constituencyId),
        queryFn: async () => {
            if (!constituencyId) return { data: [] };
            const { data } = await axios.get(`${BOOTH_ENDPOINTS.FETCH_BOOTHS}`, {
                params: { constituency_id: constituencyId },
            });
            if (data.status !== "success") throw new Error(data.message || "Failed to load booths");
            return data;
        },
        staleTime: 5 * 60 * 1000,
        cacheTime: 15 * 60 * 1000,
        retry: 1,
        enabled: enableStatus,
        onError: (err) => toast.error(err.response?.data?.message || err?.message || "Failed to load booths"),
    });
};
