import React, { useMemo, useEffect } from "react";
import { Controller } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext.jsx";
import { MotionFormSection } from "./FormFieldSetVarients";
import { itemVariants } from "@/api/utils/constants";
import { AdvanceTextInput } from "@/components/ui/Input.jsx";
import SearchableDropdown from "@/components/ui/SearchableDropdown.jsx";

const LocationDetails = ({ control, register, errors, isCreating, watch, setValue, watchedStateId, watchedDistrictId, watchedConstituencyId }) => {
    const { axios, location } = useAppContext();

    // Watch additional form values for dependencies
    const watchedMandal = watch("mandal");
    const watchedShaktikendra = watch("shaktikendra");
    const watchedBoothName = watch("booth_name");

    // Fetch booths based on constituency
    const { data: conRes, isLoading: conLoading } = useQuery({
        queryKey: ["booths", watchedConstituencyId],
        queryFn: async () => {
            if (!watchedConstituencyId) return { data: [] };
            const { data } = await axios.get("/api/v0/location/constituencies/booths", {
                params: { constituency_id: watchedConstituencyId },
            });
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

    // Helper functions for filtered location data
    const getDistricts = () => {
        if (!location?.districts || !watchedStateId) return [];
        return location.districts.filter((d) => d.state_id === Number(watchedStateId));
    };

    const getConstituencies = () => {
        if (!location?.constituencies || !watchedDistrictId) return [];
        return location.constituencies.filter((c) => c.district_id === Number(watchedDistrictId));
    };

    // Process booth data for hierarchical selection
    const processedBoothData = useMemo(() => {
        if (!booths.length) return { mandals: [], shaktikendras: [], boothNames: [], boothNumbers: [] };

        // Get unique mandals
        const mandals = Array.from(new Set(booths.map((booth) => booth.mandal)))
            .map((mandal) => ({ id: mandal, name: mandal }))
            .sort((a, b) => a.name.localeCompare(b.name));

        // Get shaktikendras filtered by selected mandal
        const shaktikendras = watchedMandal
            ? Array.from(new Set(booths.filter((booth) => booth.mandal === watchedMandal).map((booth) => booth.shaktikendra)))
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

    // Auto-fill booth_id when booth number is selected
    useEffect(() => {
        const selectedBoothNumber = watch("booth_number");
        if (selectedBoothNumber && booths.length > 0) {
            const selectedBooth = booths.find(
                (booth) => booth.mandal === watchedMandal && booth.shaktikendra === watchedShaktikendra && booth.booth_name === watchedBoothName && booth.booth_number === selectedBoothNumber
            );

            if (selectedBooth) {
                setValue("booth_id", selectedBooth.id.toString());
            }
        }
    }, [watch("booth_number"), watchedMandal, watchedShaktikendra, watchedBoothName, booths, setValue]);

    // Clear dependent fields when parent fields change
    useEffect(() => {
        if (!watchedMandal) {
            setValue("shaktikendra", "");
            setValue("booth_name", "");
            setValue("booth_number", "");
            setValue("booth_id", "");
        }
    }, [watchedMandal, setValue]);

    useEffect(() => {
        if (!watchedShaktikendra) {
            setValue("booth_name", "");
            setValue("booth_number", "");
            setValue("booth_id", "");
        }
    }, [watchedShaktikendra, setValue]);

    useEffect(() => {
        if (!watchedBoothName) {
            setValue("booth_number", "");
            setValue("booth_id", "");
        }
    }, [watchedBoothName, setValue]);

    const clearLocationFields = (level) => {
        const fieldsToClear = {
            state: ["district_id", "constituency_id", "mandal", "shaktikendra", "booth_name", "booth_number", "booth_id"],
            district: ["constituency_id", "mandal", "shaktikendra", "booth_name", "booth_number", "booth_id"],
            constituency: ["mandal", "shaktikendra", "booth_name", "booth_number", "booth_id"],
            mandal: ["shaktikendra", "booth_name", "booth_number", "booth_id"],
            shaktikendra: ["booth_name", "booth_number", "booth_id"],
            booth_name: ["booth_number", "booth_id"],
        };

        if (fieldsToClear[level]) {
            fieldsToClear[level].forEach((field) => setValue(field, ""));
        }
    };

    return (
        <MotionFormSection title="Location Details" description="Choose the exact geographical location where this event will be held." variants={itemVariants}>
            <Controller
                control={control}
                name="state_id"
                render={({ field }) => (
                    <SearchableDropdown
                        label="State"
                        options={location?.states || []}
                        value={location?.states?.find((s) => s.id === Number(field.value)) || null}
                        onChange={(s) => {
                            field.onChange(s?.id || "");
                            clearLocationFields("state");
                        }}
                        onClear={() => {
                            field.onChange("");
                            clearLocationFields("state");
                        }}
                        error={errors.state_id?.message}
                        disabled={isCreating}
                        placeholder="Select State"
                    />
                )}
            />

            <Controller
                control={control}
                name="district_id"
                render={({ field }) => (
                    <SearchableDropdown
                        label="District"
                        options={getDistricts()}
                        value={getDistricts().find((d) => d.id === Number(field.value)) || null}
                        onChange={(d) => {
                            field.onChange(d?.id || "");
                            clearLocationFields("district");
                        }}
                        onClear={() => {
                            field.onChange("");
                            clearLocationFields("district");
                        }}
                        error={errors.district_id?.message}
                        disabled={isCreating || !watchedStateId}
                        placeholder={!watchedStateId ? "Select State first" : "Select District"}
                    />
                )}
            />

            <Controller
                control={control}
                name="constituency_id"
                render={({ field }) => (
                    <SearchableDropdown
                        label="Constituency"
                        options={getConstituencies()}
                        value={getConstituencies().find((c) => c.id === Number(field.value)) || null}
                        onChange={(c) => {
                            field.onChange(c?.id || "");
                            clearLocationFields("constituency");
                        }}
                        onClear={() => {
                            field.onChange("");
                            clearLocationFields("constituency");
                        }}
                        error={errors.constituency_id?.message}
                        disabled={isCreating || !watchedDistrictId}
                        placeholder={!watchedDistrictId ? "Select District first" : "Select Constituency"}
                    />
                )}
            />

            {/* Hierarchical Booth Selection */}
            <Controller
                control={control}
                name="mandal"
                render={({ field }) => (
                    <SearchableDropdown
                        label="Mandal"
                        options={processedBoothData.mandals}
                        value={processedBoothData.mandals.find((m) => m.id === field.value) || null}
                        onChange={(m) => {
                            field.onChange(m?.id || "");
                            clearLocationFields("mandal");
                        }}
                        onClear={() => {
                            field.onChange("");
                            clearLocationFields("mandal");
                        }}
                        error={errors.mandal?.message}
                        disabled={isCreating || !watchedConstituencyId || conLoading || !booths.length}
                        placeholder={conLoading ? "Loading booths..." : !watchedConstituencyId ? "Select Constituency first" : !booths.length ? "No booths available" : "Select Mandal"}
                    />
                )}
            />

            <Controller
                control={control}
                name="shaktikendra"
                render={({ field }) => (
                    <SearchableDropdown
                        label="Shaktikendra"
                        options={processedBoothData.shaktikendras}
                        value={processedBoothData.shaktikendras.find((s) => s.id === field.value) || null}
                        onChange={(s) => {
                            field.onChange(s?.id || "");
                            clearLocationFields("shaktikendra");
                        }}
                        onClear={() => {
                            field.onChange("");
                            clearLocationFields("shaktikendra");
                        }}
                        error={errors.shaktikendra?.message}
                        disabled={isCreating || !watchedMandal}
                        placeholder={!watchedMandal ? "Select Mandal first" : "Select Shaktikendra"}
                    />
                )}
            />

            <Controller
                control={control}
                name="booth_name"
                render={({ field }) => (
                    <SearchableDropdown
                        label="Booth Name"
                        options={processedBoothData.boothNames}
                        value={processedBoothData.boothNames.find((b) => b.id === field.value) || null}
                        onChange={(b) => {
                            field.onChange(b?.id || "");
                            clearLocationFields("booth_name");
                        }}
                        onClear={() => {
                            field.onChange("");
                            clearLocationFields("booth_name");
                        }}
                        error={errors.booth_name?.message}
                        disabled={isCreating || !watchedShaktikendra}
                        placeholder={!watchedShaktikendra ? "Select Shaktikendra first" : "Select Booth Name"}
                    />
                )}
            />

            <Controller
                control={control}
                name="booth_id"
                render={({ field }) => (
                    <SearchableDropdown
                        required
                        label="Booth Number"
                        options={processedBoothData.boothNumbers}
                        value={processedBoothData.boothNumbers.find((bn) => bn.id === field.value) || null}
                        onChange={(bn) => field.onChange(bn?.id || "")}
                        onClear={() => field.onChange("")}
                        error={errors.booth_id?.message}
                        disabled={isCreating || !watchedBoothName}
                        placeholder={!watchedBoothName ? "Select Booth Name first" : "Select Booth Number"}
                    />
                )}
            />

            <AdvanceTextInput label="Location" {...register("location")} error={errors.location?.message} required disabled={isCreating} />
        </MotionFormSection>
    );
};

export default LocationDetails;
