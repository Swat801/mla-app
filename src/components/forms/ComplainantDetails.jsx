import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Controller } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { debounce } from "lodash";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext";
import SearchableDropdown from "@/components/ui/SearchableDropdown.jsx";

const ComplainantDetails = ({ control, errors, isCreating, watch }) => {
    const { axios, user } = useAppContext();

    const [searchInput, setSearchInput] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    // Watch booth_id to filter users by booth
    const watchedBoothId = watch("booth_id");

    // Debounce search input
    const debouncedSearchHandler = useMemo(
        () =>
            debounce((searchValue) => {
                setDebouncedSearch(searchValue);
            }, 500),
        []
    );

    // Handle search input change
    const handleSearchChange = useCallback(
        (value) => {
            setSearchInput(value);
            debouncedSearchHandler(value);
        },
        [debouncedSearchHandler]
    );

    // Cleanup debounce on unmount
    useEffect(() => {
        return () => {
            debouncedSearchHandler.cancel();
        };
    }, [debouncedSearchHandler]);

    // Fetch users based on booth and search
    const { data: usersRes, isLoading: usersLoading } = useQuery({
        queryKey: ["complainants", watchedBoothId, debouncedSearch],
        queryFn: async () => {
            if (!watchedBoothId) {
                return { data: { users: [] } };
            }

            const queryParams = new URLSearchParams({
                booth_id: watchedBoothId,
                limit: "50",
            });

            if (debouncedSearch.trim()) {
                queryParams.append("search", debouncedSearch.trim());
            }

            const { data } = await axios.get(`/api/v0/principal/user?${queryParams}`);
            if (data.status !== "success") throw new Error(data.message || "Failed to load users");
            return data;
        },
        enabled: !!watchedBoothId && !!user,
        staleTime: 5 * 60 * 1000,
        cacheTime: 30 * 60 * 1000,
        retry: 1,
        onError: (err) => toast.error(err.response?.data?.message || err.message || "Failed to load users"),
    });

    // Format users for dropdown
    const userOptions = useMemo(() => {
        if (!usersRes?.data?.users) return [];

        return usersRes.data.users.map((user) => ({
            id: user.principal_id,
            name: `${user.name || "Unknown User"} - ${user.phone || "No Phone"}`,
            userData: user,
        }));
    }, [usersRes]);

    // Get placeholder based on state
    const getPlaceholder = () => {
        if (!watchedBoothId) {
            return "Select a booth first to see users";
        }
        if (usersLoading) {
            return "Loading users...";
        }
        return "Search by name or phone number...";
    };

    return (
        <motion.fieldset className="border rounded-lg p-6 dark:border-zinc-600 bg-white dark:bg-black" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <legend className="px-2 text-lg font-semibold text-gray-700 dark:text-gray-200">Complainant Details</legend>

            <div className="grid grid-cols-1 gap-4">
                <Controller
                    control={control}
                    name="complainant_id"
                    render={({ field }) => (
                        <SearchableDropdown
                            required
                            label="Select Complainant"
                            options={userOptions}
                            value={userOptions.find((user) => user.id === field.value) || null}
                            onChange={(user) => field.onChange(user?.id || "")}
                            onClear={() => field.onChange("")}
                            onSearchChange={handleSearchChange}
                            error={errors.complainant_id?.message}
                            disabled={isCreating || usersLoading || !watchedBoothId}
                            placeholder={getPlaceholder()}
                            searchInput={searchInput}
                        />
                    )}
                />

                {/* Selected User Info Display */}
                {watch("complainant_id") && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">Selected Complainant</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            <div>
                                <span className="font-medium text-gray-700 dark:text-gray-300">Name:</span>{" "}
                                <span className="text-gray-900 dark:text-white">{userOptions.find((user) => user.id === watch("complainant_id"))?.userData?.name || "N/A"}</span>
                            </div>
                            <div>
                                <span className="font-medium text-gray-700 dark:text-gray-300">Phone:</span>{" "}
                                <span className="text-gray-900 dark:text-white">{userOptions.find((user) => user.id === watch("complainant_id"))?.userData?.phone || "N/A"}</span>
                            </div>
                            <div className="md:col-span-2">
                                <span className="font-medium text-gray-700 dark:text-gray-300">Email:</span>{" "}
                                <span className="text-gray-900 dark:text-white">{userOptions.find((user) => user.id === watch("complainant_id"))?.userData?.email || "N/A"}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Help Text */}
                {!watchedBoothId && (
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <p className="text-sm text-yellow-800 dark:text-yellow-200">Please select a booth first to see the list of available users from that booth.</p>
                    </div>
                )}
            </div>
        </motion.fieldset>
    );
};

export default ComplainantDetails;
