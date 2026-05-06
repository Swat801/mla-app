import React, { useMemo, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { FiX } from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext.jsx";
import SearchableDropdown from "../ui/SearchableDropdown.jsx";
import { FormDatePicker } from "../ui/Input.jsx";
import { categoryModules } from "@/api/utils/constants.js";

const ComplaintFilterModal = ({ setCurrentPage, onApply, onClose, initialFilters }) => {
    const { axios, location } = useAppContext();
    const { states = [], districts = [], constituencies = [] } = location;

    // Default form values for complaints - use initialFilters if provided
    const defaultValues = {
        constituency: initialFilters?.constituency || "",
        mandal: initialFilters?.mandal || "",
        shaktikendra: initialFilters?.shaktikendra || "",
        booth_name: initialFilters?.booth_name || "",
        booth_id: initialFilters?.booth_id || "",
        category: initialFilters?.category || "",
        status: initialFilters?.status || "",
        start_date: initialFilters?.start_date || "",
        end_date: initialFilters?.end_date || "",
    };

    const { control, handleSubmit, reset, watch, setValue } = useForm({ defaultValues });

    // Watch form values for dependencies
    const watchedConstituency = watch("constituency");
    const watchedMandal = watch("mandal");
    const watchedShaktikendra = watch("shaktikendra");
    const watchedBoothName = watch("booth_name");

    // Fetch categories for complaints
    // const { data: catRes, isLoading: catLoading } = useQuery({
    //     queryKey: ["categories-complaint"],
    //     queryFn: async () => {
    //         const { data } = await axios.get(`/api/v0/categories/${categoryModules.complaint}`);
    //         if (data.status !== "success") throw new Error(data.message || "Failed to load categories");
    //         return data;
    //     },
    //     staleTime: 5 * 60 * 1000,
    //     cacheTime: 30 * 60 * 1000,
    //     retry: 1,
    //     onError: (err) => toast.error(err.response?.data?.message || err.message || "Failed to load categories"),
    // });

    const { data: catRes, isLoading: catLoading } = useQuery({
        queryKey: ["categories-complaint"],
        queryFn: async () => {
            const res = await axios.get(`/api/v0/categories/${categoryModules.complaint}`);
            if (res.status !== 200) {
                throw new Error(res.data?.message || "Failed to load categories");
            }
            return res.data;
        },
        staleTime: 5 * 60 * 1000,
        cacheTime: 30 * 60 * 1000,
        retry: 1,
        onError: (err) => toast.error(err.response?.data?.message || err.message || "Failed to load categories"),
    });

    // Simple category options - just names
    const categoryOptions = useMemo(() => {
        const categories = catRes?.data?.[0]?.children || [];
        return categories.map((category) => ({
            id: category.name, // Use name as ID since we're sending name to API
            name: category.name,
        }));
    }, [catRes]);

    // Fetch booths based on constituency
    const { data: conRes, isLoading: conLoading } = useQuery({
        queryKey: ["booths", watchedConstituency],
        queryFn: async () => {
            if (!watchedConstituency) return { data: [] };
            const { data } = await axios.get(`/api/v0/location/constituencies/${watchedConstituency}/booths`);
            if (data.status !== "success") throw new Error(data.message || "Failed to load booths");
            return data;
        },
        enabled: !!watchedConstituency,
        staleTime: 5 * 60 * 1000,
        cacheTime: 30 * 60 * 1000,
        retry: 1,
        onError: (err) => toast.error(err.response?.data?.message || err.message || "Failed to load booths"),
    });

    const booths = useMemo(() => conRes?.data || [], [conRes]);

    // Process booth data for hierarchical selection
    const processedBoothData = useMemo(() => {
        if (!booths.length) return { mandals: [], shaktikendras: [], boothNames: [], boothNumbers: [] };

        // Get unique mandals
        const mandals = Array.from(new Set(booths.map((booth) => booth.mandal)))
            .filter(Boolean)
            .map((mandal) => ({ id: mandal, name: mandal }))
            .sort((a, b) => a.name.localeCompare(b.name));

        // Get shaktikendras filtered by selected mandal
        const shaktikendras = watchedMandal
            ? Array.from(new Set(booths.filter((booth) => booth.mandal === watchedMandal).map((booth) => booth.shaktikendra)))
                  .filter(Boolean)
                  .map((shaktikendra) => ({ id: shaktikendra, name: shaktikendra }))
                  .sort((a, b) => a.name.localeCompare(b.name))
            : [];

        // Get booth names filtered by selected mandal and shaktikendra
        const boothNames =
            watchedMandal && watchedShaktikendra
                ? Array.from(
                      booths
                          .filter((booth) => booth.mandal === watchedMandal && booth.shaktikendra === watchedShaktikendra)
                          .reduce((map, booth) => {
                              if (!map.has(booth.booth_name)) {
                                  map.set(booth.booth_name, { id: booth.booth_name, name: booth.booth_name });
                              }
                              return map;
                          }, new Map())
                          .values()
                  ).sort((a, b) => a.name.localeCompare(b.name))
                : [];

        // Get booth numbers filtered by selected mandal, shaktikendra and booth name
        const boothNumbers =
            watchedMandal && watchedShaktikendra && watchedBoothName
                ? Array.from(
                      new Set(
                          booths
                              .filter((booth) => booth.mandal === watchedMandal && booth.shaktikendra === watchedShaktikendra && booth.booth_name === watchedBoothName)
                              .map((booth) => ({ id: booth.id, name: booth.booth_number }))
                      )
                  ).sort((a, b) => a.name.localeCompare(b.name))
                : [];

        return { mandals, shaktikendras, boothNames, boothNumbers };
    }, [booths, watchedMandal, watchedShaktikendra, watchedBoothName]);

    // Field configuration for complaints
    const fieldMeta = useMemo(
        () => ({
            constituency: {
                type: "dropdown",
                label: "Constituency",
                options: constituencies.map((constituency) => ({ id: constituency.id, name: constituency.name })),
            },
            mandal: {
                type: "dropdown",
                label: "Mandal",
                options: processedBoothData.mandals,
            },
            shaktikendra: {
                type: "dropdown",
                label: "Shaktikendra",
                options: processedBoothData.shaktikendras,
            },
            booth_name: {
                type: "dropdown",
                label: "Booth Name",
                options: processedBoothData.boothNames,
            },
            booth_id: {
                type: "dropdown",
                label: "Booth Number",
                options: processedBoothData.boothNumbers,
            },
            category: {
                type: "dropdown",
                label: "Category",
                options: categoryOptions,
            },
            status: {
                type: "checkbox-single",
                label: "Status",
                options: [
                    { value: "registered", label: "Registered" },
                    { value: "in-process", label: "In Process" },
                    { value: "completed", label: "Completed" },
                ],
            },
            start_date: {
                type: "date",
                label: "Start Date",
            },
            end_date: {
                type: "date",
                label: "End Date",
            },
        }),
        [constituencies, processedBoothData, categoryOptions]
    );

    // Clear dependent fields when parent fields change
    useEffect(() => {
        if (!watchedConstituency) {
            setValue("mandal", "");
            setValue("shaktikendra", "");
            setValue("booth_name", "");
            setValue("booth_id", "");
        }
    }, [watchedConstituency, setValue]);

    useEffect(() => {
        if (!watchedMandal) {
            setValue("shaktikendra", "");
            setValue("booth_name", "");
            setValue("booth_id", "");
        }
    }, [watchedMandal, setValue]);

    useEffect(() => {
        if (!watchedShaktikendra) {
            setValue("booth_name", "");
            setValue("booth_id", "");
        }
    }, [watchedShaktikendra, setValue]);

    useEffect(() => {
        if (!watchedBoothName) {
            setValue("booth_id", "");
        }
    }, [watchedBoothName, setValue]);

    const onSubmit = (data) => {
        setCurrentPage(1);
        onApply(data);
        onClose();
    };

    const handleReset = () => {
        const emptyFilters = {
            constituency: "",
            mandal: "",
            shaktikendra: "",
            booth_name: "",
            booth_id: "",
            category: "",
            status: "",
            start_date: "",
            end_date: "",
        };
        reset(emptyFilters);
    };

    // Get placeholder based on dependencies
    const getPlaceholder = (field) => {
        const placeholders = {
            mandal: !watchedConstituency ? "Select Constituency first" : conLoading ? "Loading booths..." : !booths.length ? "No booths available" : "Select Mandal",
            shaktikendra: !watchedMandal ? "Select Mandal first" : "Select Shaktikendra",
            booth_name: !watchedShaktikendra ? "Select Shaktikendra first" : "Select Booth Name",
            booth_id: !watchedBoothName ? "Select Booth Name first" : "Select Booth Number",
            category: catLoading ? "Loading categories..." : "Select Category",
        };
        return placeholders[field] || fieldMeta[field]?.label || "Select";
    };

    // Get disabled state based on dependencies
    const getDisabledState = (field) => {
        const disabledConditions = {
            mandal: !watchedConstituency || conLoading || !booths.length,
            shaktikendra: !watchedMandal,
            booth_name: !watchedShaktikendra,
            booth_id: !watchedBoothName,
            category: catLoading,
        };
        return disabledConditions[field] || false;
    };

    // Custom single checkbox handler
    const handleSingleCheckbox = (fieldName, value, currentValue, onChange) => {
        const newValue = currentValue === value ? "" : value;
        onChange(newValue);
    };

    return (
        <div onClick={onClose} className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
            <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-zinc-900 p-6 rounded-lg shadow-lg w-full max-w-[600px] max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Filter Complaints</h1>
                    <FiX className="cursor-pointer text-gray-500 hover:text-red-500 transition-colors" size={24} onClick={onClose} />
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* First Section: Location Selector */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Location Selection</h3>

                        {/* Constituency - Full width */}
                        <div className="mb-4">
                            <Controller
                                name="constituency"
                                control={control}
                                render={({ field: fh }) => (
                                    <SearchableDropdown
                                        label="Constituency"
                                        options={fieldMeta.constituency.options || []}
                                        value={fieldMeta.constituency.options?.find((opt) => opt.id === fh.value) || null}
                                        onChange={(d) => fh.onChange(d?.id || "")}
                                        onClear={() => fh.onChange("")}
                                        placeholder="Select Constituency"
                                    />
                                )}
                            />
                        </div>

                        {/* Mandal and Shaktikendra - 2 columns */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <Controller
                                name="mandal"
                                control={control}
                                render={({ field: fh }) => (
                                    <SearchableDropdown
                                        label="Mandal"
                                        options={fieldMeta.mandal.options || []}
                                        value={fieldMeta.mandal.options?.find((opt) => opt.id === fh.value) || null}
                                        onChange={(d) => fh.onChange(d?.id || "")}
                                        onClear={() => fh.onChange("")}
                                        disabled={getDisabledState("mandal")}
                                        placeholder={getPlaceholder("mandal")}
                                    />
                                )}
                            />

                            <Controller
                                name="shaktikendra"
                                control={control}
                                render={({ field: fh }) => (
                                    <SearchableDropdown
                                        label="Shaktikendra"
                                        options={fieldMeta.shaktikendra.options || []}
                                        value={fieldMeta.shaktikendra.options?.find((opt) => opt.id === fh.value) || null}
                                        onChange={(d) => fh.onChange(d?.id || "")}
                                        onClear={() => fh.onChange("")}
                                        disabled={getDisabledState("shaktikendra")}
                                        placeholder={getPlaceholder("shaktikendra")}
                                    />
                                )}
                            />
                        </div>

                        {/* Booth Name and Booth Number - 2 columns */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Controller
                                name="booth_name"
                                control={control}
                                render={({ field: fh }) => (
                                    <SearchableDropdown
                                        label="Booth Name"
                                        options={fieldMeta.booth_name.options || []}
                                        value={fieldMeta.booth_name.options?.find((opt) => opt.id === fh.value) || null}
                                        onChange={(d) => fh.onChange(d?.id || "")}
                                        onClear={() => fh.onChange("")}
                                        disabled={getDisabledState("booth_name")}
                                        placeholder={getPlaceholder("booth_name")}
                                    />
                                )}
                            />

                            <Controller
                                name="booth_id"
                                control={control}
                                render={({ field: fh }) => (
                                    <SearchableDropdown
                                        label="Booth Number"
                                        options={fieldMeta.booth_id.options || []}
                                        value={fieldMeta.booth_id.options?.find((opt) => opt.id === fh.value) || null}
                                        onChange={(d) => fh.onChange(d?.id || "")}
                                        onClear={() => fh.onChange("")}
                                        disabled={getDisabledState("booth_id")}
                                        placeholder={getPlaceholder("booth_id")}
                                    />
                                )}
                            />
                        </div>
                    </div>

                    <div className="border-t border-gray-200 dark:border-zinc-700 my-6"></div>

                    {/* Second Section: Category */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Complaint Category</h3>
                        <Controller
                            name="category"
                            control={control}
                            render={({ field: fh }) => (
                                <SearchableDropdown
                                    label="Category"
                                    options={fieldMeta.category.options || []}
                                    value={fieldMeta.category.options?.find((opt) => opt.id === fh.value) || null}
                                    onChange={(d) => fh.onChange(d?.id || "")}
                                    onClear={() => fh.onChange("")}
                                    disabled={getDisabledState("category")}
                                    placeholder={getPlaceholder("category")}
                                />
                            )}
                        />
                    </div>

                    <div className="border-t border-gray-200 dark:border-zinc-700 my-6"></div>

                    {/* Third Section: Status */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Complaint Status</h3>
                        <Controller
                            name="status"
                            control={control}
                            render={({ field: fh }) => (
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                                    <div className="flex flex-wrap gap-4">
                                        {fieldMeta.status.options.map((option) => (
                                            <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={fh.value === option.value}
                                                    onChange={() => handleSingleCheckbox("status", option.value, fh.value, fh.onChange)}
                                                    className="w-4 h-4 text-blue-600 bg-white dark:bg-zinc-800 border-gray-300 dark:border-zinc-600 rounded focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 transition-colors duration-200"
                                                />
                                                <span className="text-sm text-gray-700 dark:text-gray-300">{option.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}
                        />
                    </div>

                    <div className="border-t border-gray-200 dark:border-zinc-700 my-6"></div>

                    {/* Fourth Section: Date Range */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Date Range</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Controller
                                name="start_date"
                                control={control}
                                render={({ field: fh }) => <FormDatePicker label="Start Date" name="start_date" value={fh.value} onChange={fh.onChange} />}
                            />

                            <Controller name="end_date" control={control} render={({ field: fh }) => <FormDatePicker label="End Date" name="end_date" value={fh.value} onChange={fh.onChange} />} />
                        </div>
                    </div>

                    <div className="border-t border-gray-200 dark:border-zinc-700 my-6"></div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleReset}
                            className="px-6 py-2 rounded-lg bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-zinc-600 transition-colors font-medium"
                        >
                            Reset All
                        </button>
                        <button type="submit" className="px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-medium">
                            Apply Filters
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ComplaintFilterModal;
