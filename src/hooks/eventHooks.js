import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppContext } from "@/hooks/UseAppContext";

import { EVENT_ENDPOINTS } from "../api/utils/endpoints";

// Query keys for events
export const eventKeys = {
    all: ["events"],
    lists: () => [...eventKeys.all, "list"],
    list: (filters, page, limit) => [...eventKeys.lists(), { ...filters, page, limit }],
    details: () => [...eventKeys.all, "detail"],
    detail: (id) => [...eventKeys.details(), id],
};

// Hook to fetch single event
export const useEvent = (eventId) => {
    const { axios, user } = useAppContext();

    return useQuery({
        queryKey: eventKeys.detail(eventId),
        queryFn: async () => {
            const res = await axios.get(`${EVENT_ENDPOINTS.FETCH_EVENTS}/${eventId}`);
            if (res.data.status !== "success") {
                throw new Error(response.data.message || "Cannot fetch event");
            }
            return res.data.data;
        },
        enabled: !!user && !!eventId,
        retry: 1,
        onError: (error) => {
            toast.error(error.response?.data?.message || error?.message || "Cannot fetch event");
        },
    });
};

// Hook to fetch events with filters and pagination
export const useEvents = (filters = {}, page = 1, limit = 10) => {
    const { axios, user } = useAppContext();

    // Prepare active filters - remove empty values and key settings
    const activeFilters = Object.fromEntries(
        Object.entries(filters)
            .filter(([key, value]) => key !== "constituency_name" && Boolean(value))
            .map(([key, value]) => (key === "constituency" ? ["constituency_id", value] : [key, value]))
    );

    return useQuery({
        queryKey: eventKeys.list(activeFilters, page),
        queryFn: async () => {
            const params = new URLSearchParams();

            // Add pagination parameters
            params.append("page", page);
            params.append("limit", limit);

            // Add filters
            Object.entries(activeFilters).forEach(([key, value]) => {
                if (value && value !== "") {
                    params.append(key, value);
                }
            });

            const { data } = await axios.get(`${EVENT_ENDPOINTS.FETCH_EVENTS}?${params.toString()}`);

            if (data.status !== "success") {
                throw new Error(data.message || "Failed to fetch events");
            }

            return data;
        },
        enabled: !!user,
        keepPreviousData: true,
        staleTime: 5 * 60 * 1000,
        cacheTime: 30 * 60 * 1000,
        onError: (error) => {
            toast.error(error.response?.data?.message || error.message || "Failed to fetch events");
        },
    });
};

// Hook to delete event
export const useDeleteEvent = () => {
    const { axios } = useAppContext();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (eventId) => {
            const { data } = await axios.delete(EVENT_ENDPOINTS.DELETE_EVENT, {
                data: { event_ids: [Number(eventId)] },
            });

            if (data.status !== "partial") {
                throw new Error(data.message || "Failed to delete event");
            }

            return data;
        },
        onSuccess: () => {
            toast.success("Event deleted successfully");
            queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || error.message || "Failed to delete event");
        },
    });
};

// Hook to update event
export const useUpdateEvent = () => {
    const { axios } = useAppContext();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ eventId, eventData }) => {
            const { data } = await axios.put(`${EVENT_ENDPOINTS.UPDATE_EVENT}/${eventId}`, eventData);

            if (data.status !== "success") {
                throw new Error(data.message || "Failed to update event");
            }

            return data;
        },
        onSuccess: () => {
            toast.success("Event updated successfully");
            queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || error.message || "Failed to update event");
        },
    });
};

// Hook to create event
export const useCreateEvent = () => {
    const { axios } = useAppContext();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (eventData) => {
            const { data } = await axios.post(EVENT_ENDPOINTS.CREATE_EVENT, eventData);

            if (data.status !== "success") {
                throw new Error(data.message || "Failed to create event");
            }

            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || error.message || "Failed to create event");
        },
    });
};
