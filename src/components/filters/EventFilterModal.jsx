import React, { useMemo, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { XCircle } from "lucide-react";

import SearchableDropdown from "../ui/SearchableDropdown";
import { RadioGroup } from "../ui/Input";
import { useAppContext } from "@/hooks/UseAppContext";

import { useBooths } from "@/hooks/useBooths.js";
import { useCategories } from "@/hooks/useCategories.js";
import { categoryModules } from "@/api/utils/constants.js";

const EventFilterModal = ({ setCurrentPage, onApply, onClose, initialValues }) => {
    const { location } = useAppContext();
    const { constituencies = [] } = location;

    // Use initialValues to pre-populate the form
    const defaultValues = {
        constituency: initialValues?.constituency || "",
        constituency_name: initialValues?.constituency_name || "",
        mandal: initialValues?.mandal || "",
        shaktikendra: initialValues?.shaktikendra || "",
        booth_name: initialValues?.booth_name || "",
        booth_id: initialValues?.booth_id || "",
        category: initialValues?.category || "",
        type: initialValues?.type || "",
        filter: initialValues?.filter || "",
    };

    const { control, handleSubmit, reset, watch, setValue } = useForm({ defaultValues });

    // Watch form values for dependencies
    const watchedConstituency = watch("constituency");
    const watchedMandal = watch("mandal");
    const watchedShaktikendra = watch("shaktikendra");
    const watchedBoothName = watch("booth_name");

    // Reset form when initialValues change (when modal reopens)
    useEffect(() => {
        reset(defaultValues);
    }, [initialValues, reset]);

    // Update constituency name when constituency changes
    useEffect(() => {
        if (watchedConstituency) {
            const selectedConstituency = constituencies.find((c) => c.id === Number(watchedConstituency));
            if (selectedConstituency) {
                setValue("constituency_name", selectedConstituency.name);
            }
        } else {
            setValue("constituency_name", "");
        }
    }, [watchedConstituency, constituencies, setValue]);

    // Fetch categories for events
    const { data: catRes, isLoading: catLoading } = useCategories(categoryModules.event);

    // Simple category options - just names with "All Categories" option
    const categoryOptions = useMemo(() => {
        const categories = catRes?.data?.[0]?.children || [];
        const options = [{ id: "", name: "All Categories" }];
        // Add actual categories
        categories.forEach((category) => {
            options.push({
                id: category.name,
                name: category.name,
            });
        });

        return options;
    }, [catRes]);

    // Fetch booths based on constituency id
    const { data: conRes, isLoading: conLoading } = useBooths(watchedConstituency);
    const booths = useMemo(() => conRes?.data || [], [conRes]);

    // Process booth data for hierarchical selection
    const processedBoothData = useMemo(() => {
        if (!booths.length) return { mandals: [], shaktikendras: [], boothNames: [], boothNumbers: [] };

        // Get Mandals filtered by selected constituency
        const mandals = watchedConstituency
            ? Array.from(new Set(booths.map((booth) => booth.mandal)))
                  .filter(Boolean)
                  .map((mandal) => ({ id: mandal, name: mandal }))
                  .sort((a, b) => a.name.localeCompare(b.name))
            : [];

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
                ? Array.from(new Set(booths.filter((booth) => booth.mandal === watchedMandal && booth.shaktikendra === watchedShaktikendra).map((booth) => booth.booth_name)))
                      .filter(Boolean)
                      .map((boothName) => ({ id: boothName, name: boothName }))
                      .sort((a, b) => a.name.localeCompare(b.name))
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
    }, [booths, watchedConstituency, watchedMandal, watchedShaktikendra, watchedBoothName]);

    // Field configuration for events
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
            type: {
                type: "radio",
                label: "Event Type",
                options: [
                    { value: "", label: "All" },
                    { value: "public", label: "Public" },
                    { value: "private", label: "Private" },
                ],
            },
            filter: {
                type: "radio",
                label: "Time Period",
                options: [
                    { value: "", label: "All Time" },
                    { value: "Today", label: "Today" },
                    { value: "This Week", label: "This Week" },
                    { value: "This Month", label: "This Month" },
                ],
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
        // Prepare data for server with both constituency ID and name
        const serverData = {
            ...data,
            constituency_name: data.constituency_name || "",
        };

        setCurrentPage(1);
        onApply(serverData);
        onClose();
    };

    const handleReset = () => reset(defaultValues);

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

    return (
        <div onClick={onClose} className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
            <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-zinc-900 p-6 rounded-lg shadow-lg w-full max-w-[600px] max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Filter Events</h1>
                    <XCircle className="cursor-pointer text-gray-500 hover:text-red-500 transition-colors" size={24} onClick={onClose} />
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* Hidden constituency name field for server */}
                    <input type="hidden" {...control.register("constituency_name")} />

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

                        {/* Mandal, Shaktikendra, Booth Name and Booth Number - 2 columns */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            {/* Mandal */}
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

                            {/* Shaktikendra */}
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

                            {/* Booth Name */}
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

                            {/* Booth Number */}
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
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Event Category</h3>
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

                    {/* Third Section: Event Type */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Event Type</h3>
                        <Controller name="type" control={control} render={({ field: fh }) => <RadioGroup options={fieldMeta.type.options} value={fh.value} onChange={fh.onChange} />} />
                    </div>

                    <div className="border-t border-gray-200 dark:border-zinc-700 my-6"></div>

                    {/* Fourth Section: Time Period */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Time Period</h3>
                        <Controller name="filter" control={control} render={({ field: fh }) => <RadioGroup options={fieldMeta.filter.options} value={fh.value} onChange={fh.onChange} />} />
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

export default EventFilterModal;
