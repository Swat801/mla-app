export const hasActiveFilters = (filters) => {
    return Object.values(filters).some((value) => value !== "" && value !== null && value !== undefined);
};

export const getActiveFiltersDisplay = (filters) => {
    return Object.entries(filters)
        .filter(([_, value]) => value !== "" && value !== null && value !== undefined)
        .map(([key, value]) => ({ key, value }));
};

export const clearAllFilters = (setFilters, defaultFilters) => {
    setFilters(defaultFilters);
};
