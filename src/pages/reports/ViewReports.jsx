import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Users, Calendar, UserCheck, UserX, UserMinus, Eye, EyeOff, Clock, CalendarDays, TrendingUp, Filter, X } from "lucide-react";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext";
import ReportsFilterModal from "@/components/filters/ReportFilterModal";

const ViewReports = () => {
    const { axios } = useAppContext();
    const [filterModalOpen, setFilterModalOpen] = useState(false);
    const [selectedFilters, setSelectedFilters] = useState({
        constituency_id: "",
        mandal: "",
        shaktikendra: "",
        booth_id: "",
        booth_number: "",
        booth_name: "",
    });

    // Build query parameters for API call
    const queryParams = new URLSearchParams();
    Object.entries(selectedFilters).forEach(([key, value]) => {
        if (value && value !== "") {
            queryParams.append(key, value);
        }
    });

    // Fetch reports data with filters
    const {
        data: reportsData,
        isLoading,
        isError,
        refetch,
    } = useQuery({
        queryKey: ["reports", selectedFilters],
        queryFn: async () => {
            const { data } = await axios.get(`/api/v0/reports/super-admin?${queryParams}`);
            if (data.status !== "success") throw new Error(data.message || "Failed to fetch reports");
            return data;
        },
        staleTime: 5 * 60 * 1000,
        cacheTime: 30 * 60 * 1000,
        onError: (err) => toast.error(err.response?.data?.message || err.message || "Failed to fetch reports"),
    });

    // Check if there are any active filters
    const hasActiveFilters = Object.values(selectedFilters).some((value) => Boolean(value));

    // Clear all filters
    const clearAllFilters = () => {
        setSelectedFilters({
            constituency_id: "",
            mandal: "",
            shaktikendra: "",
            booth_id: "",
            booth_number: "",
            booth_name: "",
        });
    };

    // Apply filters from modal
    const applyFilter = (filters) => {
        setSelectedFilters(filters);
    };

    const principals = reportsData?.data?.principals || [];
    const events = reportsData?.data?.events?.[0] || {};

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.5,
            },
        },
    };

    if (isLoading) {
        return (
            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                        <p className="text-3xl font-bold text-gt dark:text-wt">Reports</p>
                    </div>
                    <button
                        onClick={() => setFilterModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 dark:bg-teal-600 text-white hover:bg-gray-700 dark:hover:bg-teal-700 transition-colors"
                    >
                        <Filter size={18} />
                        Filters
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-white dark:bg-zinc-800 rounded-xl p-6 shadow-lg animate-pulse">
                            <div className="h-4 bg-gray-300 dark:bg-zinc-600 rounded w-1/2 mb-4"></div>
                            <div className="h-8 bg-gray-300 dark:bg-zinc-600 rounded w-3/4 mb-2"></div>
                            <div className="h-4 bg-gray-300 dark:bg-zinc-600 rounded w-1/3"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                        <p className="text-3xl font-bold text-gt dark:text-wt">Reports</p>
                    </div>
                    <button
                        onClick={() => setFilterModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 dark:bg-teal-600 text-white hover:bg-gray-700 dark:hover:bg-teal-700 transition-colors"
                    >
                        <Filter size={18} />
                        Filters
                    </button>
                </div>
                <div className="text-center py-12">
                    <p className="text-red-500 text-lg">Failed to load reports. Please try again.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div className="flex flex-col">
                    <p className="text-3xl font-bold text-gt dark:text-wt">Reports Dashboard</p>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Overview of system statistics and activities</p>
                </div>
                <button
                    onClick={() => setFilterModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 dark:bg-teal-600 text-white hover:bg-gray-700 dark:hover:bg-teal-700 transition-colors"
                >
                    <Filter size={18} />
                    Filters
                </button>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
                <motion.div
                    className="flex flex-wrap gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <span className="text-sm font-medium text-blue-800 dark:text-blue-200">Active Filters:</span>
                    {Object.entries(selectedFilters).map(
                        ([key, value]) =>
                            value && (
                                <span key={key} className="flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium">
                                    {key}: {value}
                                    <X size={14} className="cursor-pointer hover:text-blue-600 dark:hover:text-blue-300" onClick={() => setSelectedFilters((prev) => ({ ...prev, [key]: "" }))} />
                                </span>
                            )
                    )}
                    <button
                        onClick={clearAllFilters}
                        className="px-3 py-1 bg-red-100 dark:bg-red-800 text-red-800 dark:text-red-200 rounded-full text-sm font-medium hover:bg-red-200 dark:hover:bg-red-700 transition-colors"
                    >
                        Clear All
                    </button>
                </motion.div>
            )}

            <motion.div className="grid grid-cols-1 lg:grid-cols-2 gap-8" variants={containerVariants} initial="hidden" animate="visible">
                {/* Principals Section */}
                <motion.div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-xl border border-gray-200 dark:border-zinc-700 overflow-hidden" variants={itemVariants}>
                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6">
                        <div className="flex items-center gap-3">
                            <Users className="text-white" size={24} />
                            <h2 className="text-xl font-bold text-white">User Management</h2>
                        </div>
                        <p className="text-blue-100 mt-1">Overview of system users and their status</p>
                    </div>

                    <div className="p-6">
                        <div className="grid grid-cols-1 gap-4">
                            {principals.map((principal, index) => (
                                <motion.div
                                    key={principal.principal_type}
                                    className="bg-gray-50 dark:bg-zinc-700 rounded-xl p-4 border border-gray-200 dark:border-zinc-600"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="font-semibold text-gray-900 dark:text-white capitalize">{principal.principal_type.replace("-", " ")}</h3>
                                        <div className="flex gap-2">
                                            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium rounded-full">
                                                Total: {Number(principal.active) + Number(principal.inactive) + Number(principal.deleted)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="text-center p-2 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                                            <UserCheck size={20} className="mx-auto text-green-600 dark:text-green-400 mb-1" />
                                            <div className="text-2xl font-bold text-green-700 dark:text-green-300">{principal.active}</div>
                                            <div className="text-xs text-green-600 dark:text-green-400">Active</div>
                                        </div>

                                        <div className="text-center p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                            <UserX size={20} className="mx-auto text-yellow-600 dark:text-yellow-400 mb-1" />
                                            <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{principal.inactive}</div>
                                            <div className="text-xs text-yellow-600 dark:text-yellow-400">Inactive</div>
                                        </div>

                                        <div className="text-center p-2 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                            <UserMinus size={20} className="mx-auto text-red-600 dark:text-red-400 mb-1" />
                                            <div className="text-2xl font-bold text-red-700 dark:text-red-300">{principal.deleted}</div>
                                            <div className="text-xs text-red-600 dark:text-red-400">Deleted</div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Events Section */}
                <motion.div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-xl border border-gray-200 dark:border-zinc-700 overflow-hidden" variants={itemVariants}>
                    <div className="bg-gradient-to-r from-green-500 to-teal-600 p-6">
                        <div className="flex items-center gap-3">
                            <Calendar className="text-white" size={24} />
                            <h2 className="text-xl font-bold text-white">Event Management</h2>
                        </div>
                        <p className="text-green-100 mt-1">Comprehensive event statistics and insights</p>
                    </div>

                    <div className="p-6">
                        <div className="grid grid-cols-2 gap-4">
                            {/* Public vs Private Events */}
                            <motion.div
                                className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 }}
                            >
                                <div className="flex items-center gap-2 mb-3">
                                    <Eye className="text-blue-600 dark:text-blue-400" size={18} />
                                    <h3 className="font-semibold text-gray-900 dark:text-white">Visibility</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{events.public_events || 0}</div>
                                        <div className="text-xs text-blue-600 dark:text-blue-400">Public</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{events.private_events || 0}</div>
                                        <div className="text-xs text-indigo-600 dark:text-indigo-400">Private</div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Event Timeline */}
                            <motion.div
                                className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 }}
                            >
                                <div className="flex items-center gap-2 mb-3">
                                    <Clock className="text-green-600 dark:text-green-400" size={18} />
                                    <h3 className="font-semibold text-gray-900 dark:text-white">Timeline</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-green-700 dark:text-green-300">{events.past_events || 0}</div>
                                        <div className="text-xs text-green-600 dark:text-green-400">Past</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{events.todays_events || 0}</div>
                                        <div className="text-xs text-emerald-600 dark:text-emerald-400">Today</div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Event Status */}
                            <motion.div
                                className="bg-gradient-to-br from-purple-50 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-200 dark:border-purple-800"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.4 }}
                            >
                                <div className="flex items-center gap-2 mb-3">
                                    <CalendarDays className="text-purple-600 dark:text-purple-400" size={18} />
                                    <h3 className="font-semibold text-gray-900 dark:text-white">Schedule</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">{events.upcoming_events || 0}</div>
                                        <div className="text-xs text-purple-600 dark:text-purple-400">Upcoming</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-pink-700 dark:text-pink-300">{events.scheduled_events || 0}</div>
                                        <div className="text-xs text-pink-600 dark:text-pink-400">Scheduled</div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Unscheduled Events */}
                            <motion.div
                                className="bg-gradient-to-br from-orange-50 to-red-100 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-4 border border-orange-200 dark:border-orange-800"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 }}
                            >
                                <div className="flex items-center gap-2 mb-3">
                                    <TrendingUp className="text-orange-600 dark:text-orange-400" size={18} />
                                    <h3 className="font-semibold text-gray-900 dark:text-white">Unscheduled</h3>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-orange-700 dark:text-orange-300">{events.unscheduled_events || 0}</div>
                                    <div className="text-xs text-orange-600 dark:text-orange-400">Need Scheduling</div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>

            {filterModalOpen && <ReportsFilterModal onApply={applyFilter} onClose={() => setFilterModalOpen(false)} initialFilters={selectedFilters} />}
        </div>
    );
};

export default ViewReports;
