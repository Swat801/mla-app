import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { debounce } from "lodash";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext";
import { TableCell, NoDataDisplay } from "@/components/ui/Tables";
import { complaintTableHeaders } from "@/api/utils/tableHeaders";
import { COMPLAINT_ENDPOINTS } from "@/api/utils/endpoints";
import { SearchInput } from "@/components/ui/Input";
import Pagination from "@/components/ui/Pagination";
import ComplaintFilterModal from "@/components/filters/ComplaintFilterModal";

const ViewComplaints = () => {
    const { user, axios } = useAppContext();
    const navigate = useNavigate();

    const [selectedFilters, setSelectedFilters] = useState({
        constituency: "",
        mandal: "",
        shaktikendra: "",
        booth_name: "",
        booth_id: "",
        category: "",
        status: "",
        start_date: "",
        end_date: "",
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [filterModalOpen, setFilterModalOpen] = useState(false);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [searchInput, setSearchInput] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    // Debounce search input using lodash
    const debouncedSearchHandler = useMemo(
        () =>
            debounce((searchValue) => {
                setDebouncedSearch(searchValue);
                setCurrentPage(1);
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

    // Prepare active filters
    const activeFilters = Object.fromEntries(
        Object.entries(selectedFilters).filter(([k, v]) => {
            if (k === "state" || k === "district" || k === "vidhan_sabha") return false;
            return Boolean(v);
        })
    );

    // Check if there are any active filters
    const hasActiveFilters = useMemo(() => {
        return Object.values(activeFilters).some((value) => Boolean(value)) || debouncedSearch;
    }, [activeFilters, debouncedSearch]);

    // Clear all filters
    const clearAllFilters = useCallback(() => {
        setSelectedFilters({
            constituency: "",
            mandal: "",
            shaktikendra: "",
            booth_name: "",
            booth_id: "",
            category: "",
            status: "",
            start_date: "",
            end_date: "",
        });
        setSearchInput("");
        setDebouncedSearch("");
        setCurrentPage(1);
    }, []);

    // Build query parameters for API call
    const queryParams = useMemo(() => {
        const params = new URLSearchParams({
            page: currentPage.toString(),
        });

        // Add search parameter
        if (debouncedSearch.trim()) {
            params.append("search", debouncedSearch.trim());
        }

        // Add filter parameters
        Object.entries(selectedFilters).forEach(([key, value]) => {
            if (value && value !== "") {
                params.append(key, value);
            }
        });

        return params.toString();
    }, [currentPage, debouncedSearch, selectedFilters]);

    // React Query: fetch complaints with search and filters
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ["complaints", currentPage, debouncedSearch, selectedFilters],
        queryFn: async () => {
            const { data } = await axios.get(`${COMPLAINT_ENDPOINTS.FETCH_COMPLAINTS}?${queryParams}`);
            if (data.status !== "success") throw new Error(data.message || "Cannot fetch complaints");
            return data;
        },
        onError: (err) => toast.error(err.response?.data?.message || err.message || "Cannot fetch complaints"),
        enabled: !!user,
        keepPreviousData: true,
        staleTime: 5 * 60 * 1000,
        cacheTime: 30 * 60 * 1000,
    });

    // Apply Filter from modal
    const applyFilter = useCallback((filters) => {
        setSelectedFilters(filters);
        setSelectedComplaint(null);
        setCurrentPage(1);
    }, []);

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex justify-between items-start">
                {/* Left section: Title + Breadcrumbs */}
                <div className="flex flex-col">
                    <p className="text-3xl font-bold text-gt dark:text-wt">Complaints</p>
                </div>

                {/* Right section */}
                <div className="flex gap-4 items-center">
                    {/* Search box with debounced input */}
                    <SearchInput
                        placeholder="Search by title, description..."
                        value={searchInput}
                        onChange={handleSearchChange}
                        onSearch={() => {}} // Using debounced search instead
                    />

                    {/* Clear Filters Button - Show only when filters are active */}
                    {hasActiveFilters && (
                        <button
                            onClick={clearAllFilters}
                            className="px-4 py-2 rounded-lg bg-gray-300 dark:bg-zinc-700 text-gray-700 dark:text-gray-200 hover:bg-gray-400 dark:hover:bg-zinc-600 transition-colors font-medium"
                        >
                            Clear Filters
                        </button>
                    )}

                    <button
                        className="cursor-pointer px-5 py-3 rounded-lg text-md font-semibold shadow bg-gray-800 dark:bg-teal-600 text-white hover:bg-gray-700 dark:hover:bg-teal-700 transition-colors duration-300"
                        onClick={() => setFilterModalOpen(true)}
                    >
                        Filters
                    </button>
                </div>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
                <div className="flex flex-wrap gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <span className="text-sm font-medium text-blue-800 dark:text-blue-200">Active Filters:</span>
                    {Object.entries(activeFilters).map(
                        ([key, value]) =>
                            value && (
                                <span key={key} className="px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium">
                                    {key}: {value}
                                </span>
                            )
                    )}
                    {debouncedSearch && <span className="px-3 py-1 bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200 rounded-full text-sm font-medium">Search: {debouncedSearch}</span>}
                </div>
            )}

            {/* Loading / Error */}
            {isLoading && <p className="text-center py-4">Loading complaints...</p>}
            {isError && <p className="text-center py-4 text-red-500">Failed to fetch complaints</p>}

            {/* Complaints Table */}
            <div className="overflow-x-auto scrollbar-hide rounded-lg shadow-md">
                <table className="min-w-full border-collapse ">
                    <thead className="bg-gray-800 dark:bg-black text-white/80">
                        <tr>
                            {complaintTableHeaders.map((header) => (
                                <th key={header.split(" ").join().toLowerCase() + "complaint"} className="px-4 py-3 text-center text-sm font-semibold">
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-200/10 dark:bg-black/40 dark:text-gray-100/95">
                        {data?.data?.length > 0 ? (
                            data.data.map((complaint, idx) => (
                                <React.Fragment key={complaint.complaint_id}>
                                    {/* Main Row */}
                                    <tr className="text-center transition-colors hover:bg-gray-100 cursor-pointer dark:hover:bg-black/30" onClick={() => navigate(`${complaint.complaint_id}`)}>
                                        <TableCell>{(currentPage - 1) * 10 + idx + 1}</TableCell>
                                        <TableCell>{complaint.title}</TableCell>
                                        <TableCell>{complaint.category}</TableCell>
                                        <TableCell>{complaint.complainant_name}</TableCell>
                                        <TableCell className={`${complaint.status === "completed" ? "text-green-600" : complaint.status === "in-process" ? "text-yellow-600" : "text-red-600"}`}>
                                            {complaint.status}
                                        </TableCell>
                                    </tr>
                                </React.Fragment>
                            ))
                        ) : (
                            <NoDataDisplay colspan={8} />
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <Pagination currentPage={currentPage} totalPages={data?.Pagination?.totalPages || 1} setCurrentPage={setCurrentPage} />

            {/* Modal for filters */}
            {filterModalOpen && (
                <ComplaintFilterModal
                    setCurrentPage={setCurrentPage}
                    onApply={applyFilter}
                    onClose={() => setFilterModalOpen(false)}
                    initialFilters={selectedFilters} // Pass current filters to modal
                />
            )}
        </div>
    );
};

export default ViewComplaints;

// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import { useNavigate } from "react-router";
// import { useQuery } from "@tanstack/react-query";
// import { debounce } from "lodash";
// import toast from "react-hot-toast";

// import { useAppContext } from "@/hooks/UseAppContext.jsx";
// import { TableCell, NoDataDisplay } from "@/components/Tables";
// import { complaintTableHeaders } from "@/api/tableHeaders";
// import { COMPLAINT_ENDPOINTS } from "@/api/endpoints";
// import Pagination from "@/components/Pagination";
// import Breadcrums from "@/components/Breadcrums";
// import ComplaintFilterModal from "@/components/filters/ComplaintFilterModal";
// import { formatDate } from "@/api/healperFunctions";
// import { SearchInput } from "@/components/Input";

// const ViewComplaints = () => {
//     const { user, axios } = useAppContext();
//     const navigate = useNavigate();

//     const [selectedFilters, setSelectedFilters] = useState({
//         constituency: "",
//         mandal: "",
//         shaktikendra: "",
//         booth_name: "",
//         booth_id: "",
//         category: "",
//         status: "",
//         start_date: "",
//         end_date: "",
//     });

//     const [currentPage, setCurrentPage] = useState(1);
//     const [filterModalOpen, setFilterModalOpen] = useState(false);
//     const [selectedComplaint, setSelectedComplaint] = useState(null);
//     const [searchInput, setSearchInput] = useState("");
//     const [debouncedSearch, setDebouncedSearch] = useState("");

//     // Debounce search input using lodash
//     const debouncedSearchHandler = useMemo(
//         () =>
//             debounce((searchValue) => {
//                 setDebouncedSearch(searchValue);
//                 setCurrentPage(1);
//             }, 500),
//         []
//     );

//     // Handle search input change
//     const handleSearchChange = useCallback(
//         (value) => {
//             setSearchInput(value);
//             debouncedSearchHandler(value);
//         },
//         [debouncedSearchHandler]
//     );

//     // Cleanup debounce on unmount
//     useEffect(() => {
//         return () => {
//             debouncedSearchHandler.cancel();
//         };
//     }, [debouncedSearchHandler]);

//     // Prepare active filters
//     const activeFilters = Object.fromEntries(
//         Object.entries(selectedFilters).filter(([k, v]) => {
//             if (k === "state" || k === "district" || k === "vidhan_sabha") return false;
//             return Boolean(v);
//         })
//     );

//     // Check if there are any active filters
//     const hasActiveFilters = useMemo(() => {
//         return Object.values(activeFilters).some((value) => Boolean(value));
//     }, [activeFilters]);

//     // Clear all filters
//     const clearAllFilters = useCallback(() => {
//         setSelectedFilters({
//             constituency: "",
//             mandal: "",
//             shaktikendra: "",
//             booth_name: "",
//             booth_id: "",
//             category: "",
//             status: "",
//             start_date: "",
//             end_date: "",
//         });
//         setSearchInput("");
//         setDebouncedSearch("");
//         setCurrentPage(1);
//     }, []);

//     // Build query parameters for API call
//     const queryParams = useMemo(() => {
//         const params = new URLSearchParams({
//             page: currentPage.toString(),
//         });

//         // Add search parameter
//         if (debouncedSearch.trim()) {
//             params.append("search", debouncedSearch.trim());
//         }

//         // Add filter parameters
//         Object.entries(selectedFilters).forEach(([key, value]) => {
//             if (value && value !== "") {
//                 params.append(key, value);
//             }
//         });

//         return params.toString();
//     }, [currentPage, debouncedSearch, selectedFilters]);

//     // React Query: fetch complaints with search and filters
//     const { data, isLoading, isError, refetch } = useQuery({
//         queryKey: ["complaints", currentPage, debouncedSearch, selectedFilters],
//         queryFn: async () => {
//             const { data } = await axios.get(`${COMPLAINT_ENDPOINTS.FETCH_COMPLAINTS}?${queryParams}`);
//             if (data.status !== "success") throw new Error(data.message || "Cannot fetch complaints");
//             return data;
//         },
//         onError: (err) => toast.error(err.response?.data?.message || err.message || "Cannot fetch complaints"),
//         enabled: !!user,
//         keepPreviousData: true,
//         staleTime: 5 * 60 * 1000,
//         cacheTime: 30 * 60 * 1000,
//     });

//     // Apply Filter from modal
//     const applyFilter = useCallback((filters) => {
//         setSelectedFilters(filters);
//         setSelectedComplaint(null);
//         setCurrentPage(1);
//     }, []);
//     return (
//         <div className="flex flex-col gap-6">
//             {/* Header */}
//             <div className="flex justify-between items-start">
//                 {/* Left section: Title + Breadcrumbs */}
//                 <div className="flex flex-col">
//                     <p className="text-3xl font-bold text-gt dark:text-wt">Complaints</p>
//                     <Breadcrums mandal={selectedFilters.mandal} shaktikendra={selectedFilters.shaktikendra} booth_name={selectedFilters.booth_name} booth_number={selectedFilters.booth_id} />
//                 </div>

//                 {/* Right section */}
//                 <div className="flex gap-4 items-center">
//                     {/* Search box with debounced input */}
//                     <SearchInput
//                         placeholder="Search by title, description..."
//                         value={searchInput}
//                         onChange={handleSearchChange}
//                         onSearch={() => {}} // Using debounced search instead
//                     />

//                     {/* Clear Filters Button - Show only when filters are active */}
//                     {hasActiveFilters && (
//                         <button
//                             onClick={clearAllFilters}
//                             className="px-4 py-2 rounded-lg bg-gray-300 dark:bg-zinc-700 text-gray-700 dark:text-gray-200 hover:bg-gray-400 dark:hover:bg-zinc-600 transition-colors font-medium"
//                         >
//                             Clear Filters
//                         </button>
//                     )}

//                     <button
//                         className="cursor-pointer px-5 py-3 rounded-lg text-md font-semibold shadow bg-gray-800 dark:bg-teal-600 text-white hover:bg-gray-700 dark:hover:bg-teal-700 transition-colors duration-300"
//                         onClick={() => setFilterModalOpen(true)}
//                     >
//                         Filters
//                     </button>
//                 </div>
//             </div>

//             {/* Active Filters Display */}
//             {hasActiveFilters && (
//                 <div className="flex flex-wrap gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
//                     <span className="text-sm font-medium text-blue-800 dark:text-blue-200">Active Filters:</span>
//                     {Object.entries(activeFilters).map(
//                         ([key, value]) =>
//                             value && (
//                                 <span key={key} className="px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium">
//                                     {key}: {value}
//                                 </span>
//                             )
//                     )}
//                     {debouncedSearch && <span className="px-3 py-1 bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200 rounded-full text-sm font-medium">Search: {debouncedSearch}</span>}
//                 </div>
//             )}

//             {/* Loading / Error */}
//             {isLoading && <p className="text-center py-4">Loading complaints...</p>}
//             {isError && <p className="text-center py-4 text-red-500">Failed to fetch complaints</p>}

//             {/* Complaints Table */}
//             <div className="overflow-x-auto scrollbar-hide rounded-lg shadow-md">
//                 <table className="min-w-full border-collapse ">
//                     <thead className="bg-gray-800 dark:bg-black text-white/80">
//                         <tr>
//                             {complaintTableHeaders.map((header) => (
//                                 <th key={header.split(" ").join().toLowerCase() + "complaint"} className="px-4 py-3 text-center text-sm font-semibold">
//                                     {header}
//                                 </th>
//                             ))}
//                         </tr>
//                     </thead>

//                     <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-200/10 dark:bg-black/40 dark:text-gray-100/95">
//                         {data?.data?.length > 0 ? (
//                             data.data.map((complaint, idx) => (
//                                 <React.Fragment key={complaint.complaint_id}>
//                                     {/* Main Row */}
//                                     <tr
//                                         className="text-center transition-colors hover:bg-gray-100 cursor-pointer dark:hover:bg-black/30"
//                                         onClick={
//                                             () => navigate(`${complaint.complaint_id}`)
//                                             //setSelectedComplaint(selectedComplaint === idx ? null : idx)
//                                         }
//                                     >
//                                         <TableCell>{(currentPage - 1) * 10 + idx + 1}</TableCell>
//                                         <TableCell>{complaint.title}</TableCell>
//                                         <TableCell>{complaint.category}</TableCell>
//                                         <TableCell>{complaint.complainant_name}</TableCell>
//                                         <TableCell className={`${complaint.status === "completed" ? "text-green-600" : complaint.status === "in-process" ? "text-yellow-600" : "text-red-600"}`}>
//                                             {complaint.status}
//                                         </TableCell>
//                                     </tr>
//                                 </React.Fragment>
//                             ))
//                         ) : (
//                             <NoDataDisplay colspan={8} />
//                         )}
//                     </tbody>
//                 </table>
//             </div>

//             {/* Pagination */}
//             <Pagination currentPage={currentPage} totalPages={data?.Pagination?.totalPages || 1} setCurrentPage={setCurrentPage} />

//             {/* Modal for filters */}
//             {filterModalOpen && <ComplaintFilterModal setCurrentPage={setCurrentPage} onApply={applyFilter} onClose={() => setFilterModalOpen(false)} />}
//         </div>
//     );
// };

// export default ViewComplaints;

// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate } from "react-router";
// import { useQuery } from "@tanstack/react-query";
// import toast from "react-hot-toast";

// import { useAppContext } from "@/hooks/UseAppContext.jsx";
// import { TableCell, NoDataDisplay } from "@/components/Tables";
// import { complaintTableHeaders } from "@/api/tableHeaders";
// import { COMPLAINT_ENDPOINTS } from "@/api/endpoints";
// import Pagination from "@/components/Pagination";
// import Breadcrums from "@/components/Breadcrums";
// import ComplaintFilterModal from "@/components/filters/ComplaintFilterModal";
// import { formatDate } from "@/api/healperFunctions";

// const ViewComplaints = () => {
//     const { user, axios } = useAppContext();
//     const navigate = useNavigate();

//     const [selectedFilters, setSelectedFilters] = useState({
//         mandal: "",
//         shaktikendra: "",
//         booth_name: "",
//         booth_number: "",
//     });

//     const [currentPage, setCurrentPage] = useState(1);
//     const [filterModalOpen, setFilterModalOpen] = useState(false);
//     const [selectedComplaint, setSelectedComplaint] = useState(null);

//     // Prepare active filters
//     const activeFilters = Object.fromEntries(
//         Object.entries(selectedFilters).filter(([k, v]) => {
//             if (k === "state" || k === "district" || k === "vidhan_sabha") return false;
//             return Boolean(v);
//         })
//     );

//     // React Query: fetch complaints
//     const { data, isLoading, isError, refetch } = useQuery({
//         queryKey: ["complaints", currentPage],
//         queryFn: async () => {
//             const query = new URLSearchParams({ page: currentPage }).toString();
//             const { data } = await axios.get(`${COMPLAINT_ENDPOINTS.FETCH_COMPLAINTS}?${query}`);
//             if (data.status !== "success") throw new Error(data.message || "Cannot fetch complaints");
//             return data;
//         },
//         onError: (err) => toast.error(err.response?.data?.message || err.message || "Cannot fetch complaints"),
//         enabled: !!user,
//         keepPreviousData: true,
//         staleTime: 5 * 60 * 1000,
//         cacheTime: 30 * 60 * 1000,
//     });

//     // Apply Filter
//     const applyFilter = () => {
//         setSelectedComplaint(null);
//         setCurrentPage(1);
//         refetch();
//     };

//     return (
//         <div className="flex flex-col gap-6">
//             {/* Header */}
//             <div className="flex justify-between items-start">
//                 {/* Left section: Title + Breadcrumbs */}
//                 <div className="flex flex-col">
//                     <p className="text-3xl font-bold text-gt dark:text-wt">Complaints</p>
//                     <Breadcrums mandal={selectedFilters.mandal} shaktikendra={selectedFilters.shaktikendra} booth_name={selectedFilters.booth_name} booth_number={selectedFilters.booth_number} />
//                 </div>

//                 {/* Right section */}
//                 <div className="flex gap-6">
//                     <button
//                         className="cursor-pointer px-5 py-3 rounded-lg text-md font-semibold shadow bg-gray-800 dark:bg-teal-600  text-white hover:bg-gray-700 dark:hover:bg-teal-700 transition-colors duration-300"
//                         onClick={() => setFilterModalOpen(true)}
//                     >
//                         Filters
//                     </button>

//                     <button className="cursor-pointer px-5 py-3 rounded-lg text-md font-semibold shadow bg-blue-600 text-white hover:bg-blue-700 transition">Add Complaint</button>
//                 </div>
//             </div>

//             {/* Loading / Error */}
//             {isLoading && <p className="text-center py-4">Loading complaints...</p>}
//             {isError && <p className="text-center py-4 text-red-500">Failed to fetch complaints</p>}

//             {/* Complaints Table */}
//             <div className="overflow-x-auto scrollbar-hide rounded-lg shadow-md">
//                 <table className="min-w-full border-collapse ">
//                     <thead className="bg-gray-800 dark:bg-black text-white/80">
//                         <tr>
//                             {complaintTableHeaders.map((header) => (
//                                 <th key={header.split(" ").join().toLowerCase() + "complaint"} className="px-4 py-3 text-center text-sm font-semibold">
//                                     {header}
//                                 </th>
//                             ))}
//                         </tr>
//                     </thead>

//                     <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-200/10 dark:bg-black/40 dark:text-gray-100/95">
//                         {data?.data?.length > 0 ? (
//                             data.data.map((complaint, idx) => (
//                                 <React.Fragment key={complaint.complaint_id}>
//                                     {/* Main Row */}
//                                     <tr
//                                         className="text-center transition-colors hover:bg-gray-100 cursor-pointer dark:hover:bg-black/30"
//                                         onClick={
//                                             () => navigate(`${complaint.complaint_id}`)
//                                             //setSelectedComplaint(selectedComplaint === idx ? null : idx)
//                                         }
//                                     >
//                                         <TableCell>{(currentPage - 1) * 10 + idx + 1}</TableCell>
//                                         <TableCell>{complaint.title}</TableCell>
//                                         <TableCell>{complaint.category}</TableCell>
//                                         <TableCell>{complaint.complainant_name}</TableCell>
//                                         <TableCell className={`${complaint.status === "completed" ? "text-green-600" : complaint.status === "in-process" ? "text-yellow-600" : "text-red-600"}`}>
//                                             {complaint.status}
//                                         </TableCell>
//                                     </tr>

//                                     {selectedComplaint === idx && (
//                                         <tr className="bg-gray-50 dark:bg-zinc-800 ">
//                                             <td colSpan={8} className="p-4 text-left">
//                                                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4 rounded-lg bg-white dark:bg-zinc-900 shadow-md border border-zinc-200 dark:border-zinc-700">
//                                                     {/* First Line: Description */}
//                                                     <div className="md:col-span-2 lg:col-span-3">
//                                                         <label htmlFor={`description-${idx}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//                                                             Description
//                                                         </label>
//                                                         <textarea
//                                                             id={`description-${idx}`}
//                                                             disabled={true}
//                                                             value={complaint.description}
//                                                             rows={3}
//                                                             className="w-full p-3 border border-gray-300 dark:border-zinc-600 rounded-md text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-zinc-800 resize-none"
//                                                         />
//                                                     </div>

//                                                     <div className="md:col-span-2 lg:col-span-3">
//                                                         <label htmlFor={`complaintant-info-${idx}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//                                                             Complaintant Information
//                                                         </label>
//                                                         <div
//                                                             id={`complaintant-info-${idx}`}
//                                                             className="w-full p-3 border border-gray-300 dark:border-zinc-600 rounded-md text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-zinc-800"
//                                                         >
//                                                             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                                                                 <p className="text-sm font-medium">
//                                                                     <strong className="font-semibold">Name:</strong> {complaint.compliance_user}
//                                                                 </p>
//                                                                 <p className="text-sm font-medium">
//                                                                     <strong className="font-semibold">Mobile:</strong> {complaint.complainant_phone}
//                                                                 </p>
//                                                                 <p className="text-sm font-medium">
//                                                                     <strong className="font-semibold">Email:</strong> {complaint.complainant_email}
//                                                                 </p>
//                                                                 <div className="col-span-1">
//                                                                     <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                                                         <strong className="font-semibold">Booth Number:</strong> {complaint.booth_number}
//                                                                     </p>
//                                                                 </div>
//                                                                 <div className="col-span-1">
//                                                                     <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                                                         <strong className="font-semibold">Booth Name:</strong> {complaint.booth_name}
//                                                                     </p>
//                                                                 </div>
//                                                                 <div className="col-span-1">
//                                                                     <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                                                         <strong className="font-semibold">Shaktikendra:</strong> {complaint.shaktikendra}
//                                                                     </p>
//                                                                 </div>

//                                                                 {/* Fourth Line: Mandal and Vidhan Sabha */}
//                                                                 <div className="col-span-1">
//                                                                     <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                                                         <strong className="font-semibold">Mandal:</strong> {complaint.mandal}
//                                                                     </p>
//                                                                 </div>
//                                                                 <div className="col-span-1">
//                                                                     <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                                                         <strong className="font-semibold">Vidhan Sabha:</strong> {complaint.vidhan_sabha}
//                                                                     </p>
//                                                                 </div>
//                                                             </div>
//                                                         </div>
//                                                     </div>

//                                                     <div className="md:col-span-2 lg:col-span-3">
//                                                         <label htmlFor={`complaintant-info-${idx}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//                                                             Registrar Information
//                                                         </label>
//                                                         <div
//                                                             id={`complaintant-info-${idx}`}
//                                                             className="w-full p-3 border border-gray-300 dark:border-zinc-600 rounded-md text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-zinc-800"
//                                                         >
//                                                             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                                                                 <p className="text-sm font-medium">
//                                                                     <strong className="font-semibold">Name:</strong> {complaint.registered_by_name}
//                                                                 </p>
//                                                                 <p className="text-sm font-medium">
//                                                                     <strong className="font-semibold">Mobile:</strong> {complaint.registered_by_phone}
//                                                                 </p>
//                                                                 <p className="text-sm font-medium">
//                                                                     <strong className="font-semibold">Email:</strong> {complaint.registered_by_email}
//                                                                 </p>
//                                                             </div>
//                                                         </div>
//                                                     </div>

//                                                     <div className="md:col-span-2 lg:col-span-3">
//                                                         <label htmlFor={`complaintant-info-${idx}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//                                                             Assignee Information
//                                                         </label>
//                                                         <div
//                                                             id={`complaintant-info-${idx}`}
//                                                             className="w-full p-3 border border-gray-300 dark:border-zinc-600 rounded-md text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-zinc-800"
//                                                         >
//                                                             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                                                                 <p className="text-sm font-medium">
//                                                                     <strong className="font-semibold">Name:</strong> {complaint.assigned_to_name}
//                                                                 </p>
//                                                                 <p className="text-sm font-medium">
//                                                                     <strong className="font-semibold">Mobile:</strong> {complaint.assigned_to_phone}
//                                                                 </p>
//                                                                 <p className="text-sm font-medium">
//                                                                     <strong className="font-semibold">Email:</strong> {complaint.assigned_to_email}
//                                                                 </p>
//                                                             </div>
//                                                         </div>
//                                                     </div>

//                                                     {/* Second Line: User and Date Information */}

//                                                     <div className="col-span-1">
//                                                         <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                                             <strong className="font-semibold">Issue Date:</strong> {formatDate(complaint.issue_at)}
//                                                         </p>
//                                                     </div>

//                                                     {complaint.resolved_at && (
//                                                         <div className="col-span-1">
//                                                             <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                                                 <strong className="font-semibold">Resolve Date:</strong> {formatDate(complaint.resolved_at)}
//                                                             </p>
//                                                         </div>
//                                                     )}

//                                                     {complaint.created_at && (
//                                                         <div className="col-span-1">
//                                                             <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                                                 <strong className="font-semibold">Created At:</strong> {formatDate(complaint.created_at)}
//                                                             </p>
//                                                         </div>
//                                                     )}

//                                                     {complaint.updated_at && (
//                                                         <div className="col-span-1">
//                                                             <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                                                                 <strong className="font-semibold">Updated At:</strong> {formatDate(complaint.updated_at)}
//                                                             </p>
//                                                         </div>
//                                                     )}
//                                                 </div>

//                                                 <div className="md:col-span-2 lg:col-span-3 flex justify-end gap-2 mt-4">
//                                                     <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">Edit</button>
//                                                     <button className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors">Delete</button>
//                                                 </div>
//                                             </td>
//                                         </tr>
//                                     )}
//                                 </React.Fragment>
//                             ))
//                         ) : (
//                             <NoDataDisplay colspan={8} />
//                         )}
//                     </tbody>
//                 </table>
//             </div>

//             {/* Pagination */}
//             <Pagination currentPage={currentPage} totalPages={data?.Pagination?.totalPages || 1} setCurrentPage={setCurrentPage} />

//             {/* Modal for filters */}
//             {filterModalOpen && <ComplaintFilterModal setCurrentPage={setCurrentPage} onApply={applyFilter} onClose={() => setFilterModalOpen(false)} />}
//         </div>
//     );
// };

// export default ViewComplaints;
