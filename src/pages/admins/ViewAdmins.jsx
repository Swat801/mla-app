import { useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Filter, X, Users, UserPlus } from "lucide-react";

import { hasActiveFilters, getActiveFiltersDisplay } from "@/api/utils/filterHelper";
import { NoDataDisplay } from "@/components/ui/Tables";
import Pagination from "@/components/ui/Pagination";
import AdminFormModal from "@/components/ui/AdminFormModal";
import MemberFilterModal from "@/components/filters/MemberFilterModal";

import { useAdmins } from "@/hooks/memberHooks.js";

const ViewAdmins = () => {
    const limit = 10; // This should match your backend limit

    // Default filters
    const defaultFilters = {
        role: "admin",
        constituency_id: "",
        mandal: "",
        shaktikendra: "",
        booth_id: "",
        booth_number: "",
        booth_name: "",
    };

    // state variables
    const [currentPage, setCurrentPage] = useState(1);
    const [filterModalOpen, setFilterModalOpen] = useState(false);
    const [selectedFilters, setSelectedFilters] = useState(defaultFilters);
    const [selectedAdmin, setSelectedAdmin] = useState({
        admin: null,
        mode: "add",
        modalOpen: false,
    });

    // Use TanStack Query for data fetching with pagination
    const { data: responseData = {}, isLoading, isError, error, refetch, isFetching } = useAdmins(selectedFilters, currentPage, limit);

    // Extract data from response
    const admins = responseData.principals || [];
    const totalItems = responseData.total || 0;
    const totalPages = Math.ceil(totalItems / limit) || 1;

    // Filter management
    const activeFilters = useMemo(() => getActiveFiltersDisplay(selectedFilters), [selectedFilters]);
    const hasFilters = hasActiveFilters(selectedFilters);

    const handleApplyFilters = (filters) => {
        setSelectedFilters(filters);
        setCurrentPage(1); // Reset to first page when filters change
        setFilterModalOpen(false);
    };

    const handleClearFilters = () => {
        setSelectedFilters(defaultFilters);
        setCurrentPage(1);
    };

    const handleRemoveFilter = (filterKey) => {
        setSelectedFilters((prev) => ({
            ...prev,
            [filterKey]: defaultFilters[filterKey],
        }));
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
        // Scroll to top when page changes
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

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

    // Loading state
    if (isLoading) {
        return (
            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                        <p className="text-3xl font-bold text-gt dark:text-wt">Members Information</p>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">Information about all admins, sub-admins and users</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setFilterModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 dark:bg-teal-600 text-white hover:bg-gray-700 dark:hover:bg-teal-700 transition-colors"
                        >
                            <Filter size={18} />
                            Filters
                        </button>
                    </div>
                </div>

                {/* Loading skeleton */}
                <div className="space-y-4">
                    {[...Array(5)].map((_, index) => (
                        <div key={index} className="bg-white dark:bg-zinc-800 rounded-lg p-4 shadow animate-pulse">
                            <div className="flex justify-between items-center">
                                <div className="space-y-2">
                                    <div className="h-4 bg-gray-300 dark:bg-zinc-600 rounded w-32"></div>
                                    <div className="h-3 bg-gray-300 dark:bg-zinc-600 rounded w-24"></div>
                                </div>
                                <div className="h-8 bg-gray-300 dark:bg-zinc-600 rounded w-8"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Error state
    if (isError) {
        return (
            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                        <p className="text-3xl font-bold text-gt dark:text-wt">Members Information</p>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">Information about all admins, sub-admins and users</p>
                    </div>
                    <button onClick={() => refetch()} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors">
                        Retry
                    </button>
                </div>
                <div className="text-center py-12 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <p className="text-red-500 text-lg mb-2">Failed to load admins</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{error?.message}</p>
                </div>
            </div>
        );
    }

    return (
        <motion.div className="flex flex-col gap-6" variants={containerVariants} initial="hidden" animate="visible">
            {/* Header */}
            <motion.div className="flex justify-between items-start" variants={itemVariants}>
                <div className="flex flex-col">
                    <p className="text-3xl font-bold text-gt dark:text-wt">Members Information</p>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        {totalItems} {selectedFilters.role === "admin" ? "Admins" : selectedFilters.role === "sub-admin" ? "Sub-Admins" : "Users"} found
                        {isFetching && <span className="ml-2 text-blue-500">(Updating...)</span>}
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setFilterModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 dark:bg-teal-600 text-white hover:bg-gray-700 dark:hover:bg-teal-700 transition-colors"
                    >
                        <Filter size={18} />
                        Filters
                        {hasFilters && <span className="bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{activeFilters.length}</span>}
                    </button>
                </div>
            </motion.div>

            {/* Active Filters Display */}
            <AnimatePresence>
                {hasFilters && (
                    <motion.div
                        className="flex flex-wrap gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <span className="text-sm font-medium text-blue-800 dark:text-blue-200 flex items-center gap-2">
                            <Users size={16} />
                            Active Filters:
                        </span>
                        {activeFilters.map(({ key, value }) => (
                            <motion.span
                                key={key}
                                className="flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium"
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.8, opacity: 0 }}
                            >
                                {key.replace("_", " ")}: {value}
                                <X size={14} className="cursor-pointer hover:text-blue-600 dark:hover:text-blue-300 ml-1" onClick={() => handleRemoveFilter(key)} />
                            </motion.span>
                        ))}
                        <button
                            onClick={handleClearFilters}
                            className="px-3 py-1 bg-red-100 dark:bg-red-800 text-red-800 dark:text-red-200 rounded-full text-sm font-medium hover:bg-red-200 dark:hover:bg-red-700 transition-colors"
                        >
                            Clear All
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Admins Table */}
            <motion.div className="overflow-x-auto scrollbar-hide rounded-lg shadow-md bg-white dark:bg-zinc-800" variants={itemVariants}>
                <table className="min-w-full border-collapse">
                    <thead className="bg-gray-800 text-white/80 dark:bg-black">
                        <tr>
                            <th className="px-4 py-3 text-center text-sm font-semibold">Index</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold">Name</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold">Phone</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold">Role</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold">Constituency</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold">Status</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-gray-200/10">
                        {admins.length > 0 ? (
                            admins.map((admin, idx) => (
                                <motion.tr
                                    key={admin.principal_id}
                                    className="text-center transition-colors hover:bg-gray-50 dark:hover:bg-zinc-700/50"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: idx * 0.05 }}
                                >
                                    <td className="px-4 py-3 text-sm">{(currentPage - 1) * limit + idx + 1}</td>
                                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{admin.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{admin.phone}</td>
                                    <td className="px-4 py-3 text-sm">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                admin.role_name === "admin"
                                                    ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
                                                    : admin.role_name === "sub-admin"
                                                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                                      : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
                                            }`}
                                        >
                                            {admin.role_name || "User"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{admin.constituency_name || "N/A"}</td>
                                    <td className="px-4 py-3 text-sm">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                admin.is_active ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                            }`}
                                        >
                                            {admin.is_active ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        <div className="flex justify-center gap-2">
                                            <button
                                                onClick={() =>
                                                    setSelectedAdmin({
                                                        admin,
                                                        mode: "view",
                                                        modalOpen: true,
                                                    })
                                                }
                                                className="p-2 text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                                                title="View Details"
                                            >
                                                <UserPlus size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))
                        ) : (
                            <NoDataDisplay colspan={8} />
                        )}
                    </tbody>
                </table>
            </motion.div>

            {/* Pagination */}
            {totalItems > 0 && (
                <motion.div variants={itemVariants}>
                    <Pagination currentPage={currentPage} totalPages={totalPages} setCurrentPage={handlePageChange} />
                </motion.div>
            )}

            {/* Admin Modal */}
            <AnimatePresence>
                {selectedAdmin.modalOpen && (
                    <AdminFormModal
                        admin={selectedAdmin.admin}
                        mode={selectedAdmin.mode}
                        onClose={() => setSelectedAdmin({ admin: null, mode: "add", modalOpen: false })}
                        onSuccess={() => refetch()}
                    />
                )}
            </AnimatePresence>

            {/* Filter Modal */}
            <AnimatePresence>{filterModalOpen && <MemberFilterModal onApply={handleApplyFilters} onClose={() => setFilterModalOpen(false)} initialFilters={selectedFilters} />}</AnimatePresence>
        </motion.div>
    );
};

export default ViewAdmins;
