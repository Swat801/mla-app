import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { debounce } from "lodash";

import { eventTableHeaders } from "@/api/utils/tableHeaders";
import { FilterButton } from "@/components/ui/Button";
import { TableCell, NoDataDisplay } from "@/components/ui/Tables";
import { SearchInput } from "@/components/ui/Input";
import { formatDate } from "@/api/utils/healperFunctions";
import Pagination from "@/components/ui/Pagination";
import EventFilterModal from "@/components/filters/EventFilterModal";

import { useEvents } from "@/hooks/eventHooks.js";

const ViewEvents = () => {
    const navigate = useNavigate();

    // state for filters
    const [selectedFilters, setSelectedFilters] = useState({
        constituency: "",
        constituency_name: "",
        mandal: "",
        shaktikendra: "",
        booth_name: "",
        booth_id: "",
        category: "",
        type: "",
        filter: "",
        search: "",
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [filterModalOpen, setFilterModalOpen] = useState(false);
    const [searchInput, setSearchInput] = useState("");

    // fetch events
    const { data, isLoading, isError } = useEvents(selectedFilters, currentPage);

    // Debounced search function
    const debouncedSearch = useCallback(
        debounce((searchValue) => {
            setSelectedFilters((prev) => ({
                ...prev,
                search: searchValue,
            }));
            setCurrentPage(1);
        }, 500),
        []
    );

    // Handle search input change
    const handleSearchChange = (newValue) => {
        setSearchInput(newValue.trim());
        if (searchInput) {
            debouncedSearch(newValue);
        }
    };

    // Apply Filter from modal
    const applyFilter = (filterData) => {
        setSelectedFilters((prev) => ({
            ...prev,
            ...filterData,
        }));

        setCurrentPage(1);
    };

    // Clear all filters
    const clearAllFilters = () => {
        setSelectedFilters({
            constituency: "",
            constituency_name: "",
            mandal: "",
            shaktikendra: "",
            booth_name: "",
            booth_id: "",
            category: "",
            type: "",
            filter: "",
            search: "",
        });
        setSearchInput("");
        setCurrentPage(1);
    };

    // Check if any filters are active
    const hasActiveFilters = Object.values(selectedFilters).some((value) => Boolean(value));

    return (
        <div className="flex flex-col gap-6">
            {/* Header*/}
            <div className="flex justify-between items-start">
                {/* Left section: Title + Breadcrumbs */}
                <div className="flex flex-col">
                    <p className="text-3xl font-bold text-gt dark:text-wt">View Events</p>
                </div>

                {/* Right section */}
                <div className="flex gap-6 items-center">
                    {/* Search box with debounced input */}
                    <SearchInput
                        placeholder={"Search by title, description..."}
                        value={searchInput}
                        onChange={handleSearchChange}
                        onSearch={() => {}} // Remove immediate search, use debounced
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

                    <FilterButton onClick={() => setFilterModalOpen(true)} />
                </div>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium text-blue-800 dark:text-blue-200">Active Filters:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {Object.entries(selectedFilters).map(([key, value]) => {
                            if (!value) return null;

                            let displayValue = value;
                            let displayKey = key;

                            // Format display values
                            if (key === "type" && value) {
                                displayValue = value === "public" ? "Public" : value === "private" ? "Private" : value;
                            }
                            if (key === "filter" && value) {
                                displayValue = value === "today" ? "Today" : value === "week" ? "This Week" : value === "month" ? "This Month" : value;
                            }
                            if (key === "category" && value) {
                                displayValue = value === "A" ? "Category A" : value === "B" ? "Category B" : value;
                            }

                            // Format display keys
                            displayKey = key
                                .split("_")
                                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                                .join(" ");

                            return (
                                <span key={key} className="px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium">
                                    {displayKey}: {displayValue}
                                </span>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Loading / Error */}
            {isLoading && <p className="text-center py-4">Loading events...</p>}
            {isError && <p className="text-center py-4 text-red-500">Failed to fetch events</p>}

            {/* Events Table */}
            <div className="overflow-x-auto scrollbar-hide rounded-lg shadow-md">
                <table className="min-w-full border-collapse">
                    <thead className="bg-gray-800 dark:bg-black text-white/80">
                        <tr>
                            {eventTableHeaders.map((header) => (
                                <th key={header.split(" ").join().toLowerCase() + "event"} className="px-4 py-3 text-center text-sm font-semibold">
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-200/10 dark:bg-black/40 dark:text-gray-100/95">
                        {data?.data?.length > 0 ? (
                            data.data.map((event, idx) => (
                                <React.Fragment key={event.event_id}>
                                    {/* main row */}
                                    <tr className="text-center transition-colors hover:bg-gray-100 cursor-pointer dark:hover:bg-black/30" onClick={() => navigate(`${event.event_id}`)}>
                                        <TableCell children={event.event_name} />
                                        <TableCell children={event.category_name} />
                                        <TableCell children={event.chief_guest} />
                                        <TableCell children={formatDate(event.event_date)} />
                                        <TableCell children={event.event_type} />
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
            <Pagination currentPage={currentPage} totalPages={Math.ceil(data?.pagination?.total / data?.pagination?.limit) || 1} setCurrentPage={setCurrentPage} />

            {/* Filter Modal */}
            {filterModalOpen && <EventFilterModal setCurrentPage={setCurrentPage} onApply={applyFilter} onClose={() => setFilterModalOpen(false)} initialValues={selectedFilters} />}
        </div>
    );
};

export default ViewEvents;
