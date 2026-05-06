import React, { useMemo, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { FiX } from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext.jsx";
import SearchableDropdown from "../ui/SearchableDropdown.jsx";

const ReportsFilterModal = ({ onApply, onClose, initialFilters }) => {
    const { axios, location } = useAppContext();
    const { states = [], districts = [], constituencies = [] } = location;

    // Format constituencies with full details for display
    const constituencyOptions = useMemo(() => {
        return constituencies.map((constituency) => {
            const state = states.find((s) => s.id === constituency.state_id);
            const district = districts.find((d) => d.id === constituency.district_id);

            return {
                id: constituency.id,
                name: `${constituency.name}, ${district?.name || ""}, ${state?.name || ""}`,
                originalData: constituency,
            };
        });
    }, [constituencies, states, districts]);

    // Use initialFilters to pre-populate the form
    const defaultValues = {
        constituency_id: initialFilters?.constituency_id || "",
        mandal: initialFilters?.mandal || "",
        shaktikendra: initialFilters?.shaktikendra || "",
        booth_id: initialFilters?.booth_id || "",
        booth_number: initialFilters?.booth_number || "",
        booth_name: initialFilters?.booth_name || "",
    };

    const { control, handleSubmit, reset, watch, setValue } = useForm({ defaultValues });

    // Watch form values for dependencies
    const watchedConstituencyId = watch("constituency_id");
    const watchedMandal = watch("mandal");
    const watchedShaktikendra = watch("shaktikendra");
    const watchedBoothName = watch("booth_name");

    // Reset form when initialFilters change (when modal reopens)
    useEffect(() => {
        reset(defaultValues);
    }, [initialFilters, reset]);

    // Fetch booths based on constituency ID
    const { data: conRes, isLoading: conLoading } = useQuery({
        queryKey: ["booths", watchedConstituencyId],
        queryFn: async () => {
            if (!watchedConstituencyId) return { data: [] };
            const { data } = await axios.get(`/api/v0/location/constituencies/${watchedConstituencyId}/booths`);
            if (data.status !== "success") throw new Error(data.message || "Failed to load booths");
            return data;
        },
        enabled: !!watchedConstituencyId,
        staleTime: 5 * 60 * 1000,
        cacheTime: 30 * 60 * 1000,
        retry: 1,
        onError: (err) => toast.error(err.response?.data?.message || err.message || "Failed to load booths"),
    });

    const booths = useMemo(() => conRes?.data || [], [conRes]);

    // Process booth data for hierarchical selection
    const processedBoothData = useMemo(() => {
        if (!booths.length) return { mandals: [], shaktikendras: [], boothNames: [], boothNumbers: [] };

        // Get Mandals filtered by selected constituency
        const mandals = watchedConstituencyId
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
    }, [booths, watchedConstituencyId, watchedMandal, watchedShaktikendra, watchedBoothName]);

    // Field configuration for reports
    const fieldMeta = useMemo(
        () => ({
            constituency_id: {
                type: "dropdown",
                label: "Constituency",
                options: constituencyOptions,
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
        }),
        [constituencyOptions, processedBoothData]
    );

    // Clear dependent fields when parent fields change
    useEffect(() => {
        if (!watchedConstituencyId) {
            setValue("mandal", "");
            setValue("shaktikendra", "");
            setValue("booth_name", "");
            setValue("booth_id", "");
            setValue("booth_number", "");
        }
    }, [watchedConstituencyId, setValue]);

    useEffect(() => {
        if (!watchedMandal) {
            setValue("shaktikendra", "");
            setValue("booth_name", "");
            setValue("booth_id", "");
            setValue("booth_number", "");
        }
    }, [watchedMandal, setValue]);

    useEffect(() => {
        if (!watchedShaktikendra) {
            setValue("booth_name", "");
            setValue("booth_id", "");
            setValue("booth_number", "");
        }
    }, [watchedShaktikendra, setValue]);

    useEffect(() => {
        if (!watchedBoothName) {
            setValue("booth_id", "");
            setValue("booth_number", "");
        }
    }, [watchedBoothName, setValue]);

    const onSubmit = (data) => {
        onApply(data);
        onClose();
    };

    const handleReset = () => {
        const emptyFilters = {
            constituency_id: "",
            mandal: "",
            shaktikendra: "",
            booth_id: "",
            booth_number: "",
            booth_name: "",
        };
        reset(emptyFilters);
    };

    // Get placeholder based on dependencies
    const getPlaceholder = (field) => {
        const placeholders = {
            mandal: !watchedConstituencyId ? "Select Constituency first" : conLoading ? "Loading booths..." : !booths.length ? "No booths available" : "Select Mandal",
            shaktikendra: !watchedMandal ? "Select Mandal first" : "Select Shaktikendra",
            booth_name: !watchedShaktikendra ? "Select Shaktikendra first" : "Select Booth Name",
            booth_id: !watchedBoothName ? "Select Booth Name first" : "Select Booth Number",
        };
        return placeholders[field] || fieldMeta[field]?.label || "Select";
    };

    // Get disabled state based on dependencies
    const getDisabledState = (field) => {
        const disabledConditions = {
            mandal: !watchedConstituencyId || conLoading || !booths.length,
            shaktikendra: !watchedMandal,
            booth_name: !watchedShaktikendra,
            booth_id: !watchedBoothName,
        };
        return disabledConditions[field] || false;
    };

    return (
        <div onClick={onClose} className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
            <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-zinc-900 p-6 rounded-lg shadow-lg w-full max-w-[600px] max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Filter Reports</h1>
                    <FiX className="cursor-pointer text-gray-500 hover:text-red-500 transition-colors" size={24} onClick={onClose} />
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* Location Selection Section */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Location Selection</h3>

                        {/* Constituency - Full width */}
                        <div className="mb-4">
                            <Controller
                                name="constituency_id"
                                control={control}
                                render={({ field: fh }) => (
                                    <SearchableDropdown
                                        label="Constituency"
                                        options={fieldMeta.constituency_id.options || []}
                                        value={fieldMeta.constituency_id.options?.find((opt) => opt.id === Number(fh.value)) || null}
                                        onChange={(d) => fh.onChange(d?.id || "")}
                                        onClear={() => fh.onChange("")}
                                        placeholder="Select Constituency, District, State"
                                    />
                                )}
                            />
                        </div>

                        {/* Mandal, Shaktikendra, Booth Name and Booth Number - 2 columns */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

export default ReportsFilterModal;
