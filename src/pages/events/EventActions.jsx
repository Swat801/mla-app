import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext";
import { AdvanceTextInput } from "@/components/ui/Input";
import SearchableDropdown from "@/components/ui/SearchableDropdown";
import { Button } from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";

import { categoryModules, types, availableScheduledOptions } from "@/api/utils/constants.js";
import { formatDateForInput, formatTimeForInput } from "@/api/utils/healperFunctions";
import { eventUpdateSchema } from "@/schema/eventSchema.js";
import { useEvent, useUpdateEvent, useDeleteEvent } from "@/hooks/eventHooks.js";
import { useBooths } from "@/hooks/useBooths.js";
import { useCategories } from "@/hooks/useCategories";

const EventActions = () => {
    // required constants
    const { id } = useParams();
    const navigate = useNavigate();

    const { location: geoLocation } = useAppContext();

    // state variables
    const [editMode, setEditMode] = useState(false);
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isGeoLocationReady, setIsGeoLocationReady] = useState(false);

    // form default values
    const {
        register,
        handleSubmit,
        reset,
        control,
        watch,
        setValue,
        formState: { errors, isDirty },
    } = useForm({
        resolver: zodResolver(eventUpdateSchema),
        defaultValues: {
            title: "",
            category_id: "",
            is_scheduled: "",
            type_id: null,
            description: "",
            event_date: "",
            start_time: "",
            end_time: "",
            state_id: null,
            district_id: null,
            constituency_id: null,
            mandal: "",
            shaktikendra: "",
            booth_name: "",
            booth_number: "",
            booth_id: null,
            location: "",
            contact_name: "",
            contact_phone: "",
            chief_guest: "",
        },
    });

    // Watch form values for location hierarchy
    const watchedStateId = watch("state_id");
    const watchedDistrictId = watch("district_id");
    const watchedConstituencyId = watch("constituency_id");
    const watchedMandal = watch("mandal");
    const watchedShaktikendra = watch("shaktikendra");
    const watchedBoothName = watch("booth_name");
    const watchedBoothNumber = watch("booth_number");
    const watchedBoothId = watch("booth_id");

    // Use Event Hooks
    const { data, isLoading, isError, error } = useEvent(id);
    const updateEventMutaion = useUpdateEvent();
    const deleteEventMutaion = useDeleteEvent();

    // Fetch booths based on constituency
    const { data: boothsData, isLoading: boothsLoading } = useBooths(watchedConstituencyId, !!watchedConstituencyId && editMode);

    // fetch categories for events
    const { data: categoriesData, isLoading: categoriesLoading } = useCategories(categoryModules.event);

    // Check if geoLocation data is loaded
    useEffect(() => {
        if (geoLocation?.states?.length && geoLocation?.districts?.length && geoLocation?.constituencies?.length) {
            setIsGeoLocationReady(true);
        }
    }, [geoLocation]);

    const handleCancel = () => {
        if (data && categoriesData && isGeoLocationReady) {
            // Find constituency details to derive state and district
            const constituencyDetails = geoLocation.constituencies?.find((option) => option.id === data.constituency_id);

            const resetFormData = {
                title: data.event_name || "",
                description: data.description || "",
                category_id: categoryOptions.find((opt) => opt.name === data.category_name)?.id || null,
                location: data.location || "",
                contact_name: data.contact_name || "",
                contact_phone: data.contact_phone || "",
                is_scheduled: availableScheduledOptions.find((opt) => opt.name?.toLowerCase() === data.is_scheduled?.toLowerCase())?.id || null,
                state_id: constituencyDetails?.state_id || null,
                district_id: constituencyDetails?.district_id || null,
                constituency_id: data.constituency_id || null,
                mandal: data.mandal || "",
                shaktikendra: data.shaktikendra || "",
                booth_name: data.booth_name || "",
                booth_number: data.booth_number || "",
                booth_id: data.booth_id || null,
                start_time: formatTimeForInput(data.start_time),
                end_time: formatTimeForInput(data.end_time),
                event_date: formatDateForInput(data.event_date),
                chief_guest: data.chief_guest || "",
                type_id: types?.find((opt) => opt.name?.toLowerCase() === data.event_type?.toLowerCase())?.id || null,
            };

            reset(resetFormData);
        }
        setEditMode(false);
    };
    const onSubmit = (values) => {
        // Better error check
        const hasErrors = Object.keys(errors).length > 0;

        if (hasErrors) {
            toast.error("Please fix the form errors before submitting");
            return;
        }

        const submitData = {
            title: values.title,
            category_id: Number(values.category_id),
            type_id: Number(values.type_id),
            description: values.description?.trim() || "",
            event_date: values.event_date,
            start_time: values.start_time || null,
            end_time: values.end_time || null,
            is_scheduled: availableScheduledOptions?.find((opt) => opt.id === values.is_scheduled)?.value,
            booth_id: Number(values.booth_id),
            location: values.location?.trim() || "",
            contact_name: values.contact_name?.trim() || "",
            contact_phone: values.contact_phone || "",
            chief_guest: values.chief_guest?.trim() || "",
        };

        updateEventMutaion.mutate(
            { eventId: id, eventData: submitData },
            {
                onSuccess: () => {
                    setEditMode(false);
                },
            }
        );
    };

    const handleEdit = () => {
        setEditMode(true);
    };

    const handleDelete = () => {
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        deleteEventMutaion.mutate(id, {
            onSuccess: () => {
                setShowDeleteModal(false);
                navigate("/events", { replace: true });
            },
        });
    };

    const cancelDelete = () => {
        setShowDeleteModal(false);
    };

    const handleBack = () => {
        navigate("/events");
    };

    // districts options for dropdown
    const getDistricts = () => {
        if (!watchedStateId || !geoLocation?.districts || !isGeoLocationReady) return [];
        return geoLocation.districts.filter((opt) => opt.state_id === Number(watchedStateId));
    };

    // constituencies options for dropdown
    const getConstituencies = () => {
        if (!watchedDistrictId || !geoLocation?.constituencies || !isGeoLocationReady) return [];
        return geoLocation.constituencies.filter((opt) => opt.district_id === Number(watchedDistrictId));
    };

    // Prepare categories for dropdown
    const categoryOptions =
        categoriesData?.data?.[0]?.children?.map((category) => ({
            id: category.id,
            name: category.name,
        })) || [];

    const booths = useMemo(() => boothsData?.data || [], [boothsData]);

    // Process booth data for hierarchical selection
    const processedBoothData = useMemo(() => {
        if (!booths.length) return { mandals: [], shaktikendras: [], boothNames: [], boothNumbers: [] };

        // Get unique mandals
        const mandals = Array.from(new Set(booths.map((booth) => booth.mandal)))
            .filter((mandal) => mandal) // Remove empty values
            .map((mandal) => ({ id: mandal, name: mandal }))
            .sort((a, b) => a.name.localeCompare(b.name));

        // Get shaktikendras filtered by selected mandal
        const shaktikendras = watchedMandal
            ? Array.from(new Set(booths.filter((booth) => booth.mandal === watchedMandal).map((booth) => booth.shaktikendra)))
                  .filter((shaktikendra) => shaktikendra) // Remove empty values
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
                              if (booth.booth_name && !map.has(booth.booth_name)) {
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

    // Use useEffect to reset form when data is available
    useEffect(() => {
        if (data && categoriesData && isGeoLocationReady && !isDataLoaded) {
            // Find constituency details to derive state and district
            const constituencyDetails = geoLocation.constituencies?.find((option) => option.id === data.constituency_id);

            const formData = {
                title: data.event_name || "",
                category_id: categoryOptions.find((opt) => opt.name === data.category_name)?.id || null,
                description: data.description || "",
                is_scheduled: availableScheduledOptions.find((opt) => opt.name?.toLowerCase() === data.is_scheduled?.toLowerCase())?.id || null,
                location: data.location || "",
                contact_name: data.contact_name || "",
                contact_phone: data.contact_phone || "",
                state_id: constituencyDetails?.state_id || null,
                district_id: constituencyDetails?.district_id || null,
                constituency_id: data.constituency_id || null,
                mandal: data.mandal || "",
                shaktikendra: data.shaktikendra || "",
                booth_name: data.booth_name || "",
                booth_number: data.booth_number || "",
                booth_id: data.booth_id || null,
                start_time: formatTimeForInput(data.start_time),
                end_time: formatTimeForInput(data.end_time),
                event_date: formatDateForInput(data.event_date),
                chief_guest: data.chief_guest || "",
                type_id: types?.find((opt) => opt.name?.toLowerCase() === data.event_type?.toLowerCase())?.id || null,
            };

            reset(formData);
            setIsDataLoaded(true);
        }
    }, [data, categoriesData, reset, isDataLoaded, geoLocation.constituencies, booths, isGeoLocationReady]);

    // Clear dependent fields when parent fields change
    const clearLocationFields = (level) => {
        if (!editMode) return;

        const fieldsToClear = {
            state: ["district_id", "constituency_id", "mandal", "shaktikendra", "booth_name", "booth_id"],
            district: ["constituency_id", "mandal", "shaktikendra", "booth_name", "booth_id"],
            constituency: ["mandal", "shaktikendra", "booth_name", "booth_id"],
            mandal: ["shaktikendra", "booth_name", "booth_id"],
            shaktikendra: ["booth_name", "booth_id"],
            booth_name: ["booth_id"],
        };

        if (fieldsToClear[level]) {
            fieldsToClear[level].forEach((field) => setValue(field, "", { shouldDirty: true }));
        }
    };

    // Show loading when geoLocation is not ready
    if (isLoading || categoriesLoading || !isGeoLocationReady) {
        return (
            <div className="flex items-center justify-center min-h-64">
                <div className="text-center">
                    <p className="text-gray-500 text-lg mb-4">{!isGeoLocationReady ? "Loading location data..." : "Loading event details..."}</p>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-64 gap-4">
                <p className="text-red-500 text-lg">Failed to load event</p>
                <p className="text-gray-500 text-sm">{error?.message}</p>
                <Button variant="primary" onClick={() => navigate("/events")}>
                    Back to Events
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 p-4 sm:p-6">
            {/* Header with Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-col">
                    <div className="flex items-center gap-3">
                        <button onClick={handleBack} className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors" title="Back to events">
                            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                        <div>
                            <p className="text-2xl sm:text-3xl font-bold text-gt dark:text-wt">Manage Event</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Event ID: {id}</p>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                    {!editMode ? (
                        <>
                            <Button type="button" variant="primary" onClick={handleEdit} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5">
                                Edit Event
                            </Button>
                            <Button type="button" variant="danger" onClick={handleDelete} disabled={deleteEventMutaion.isLoading} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5">
                                {deleteEventMutaion.isLoading ? "Deleting..." : "Delete"}
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                type="button"
                                onClick={handleCancel}
                                disabled={updateEventMutaion.isLoading}
                                className="bg-gray-500 hover:bg-gray-600 dark:bg-zinc-600 dark:hover:bg-zinc-700 text-white px-6 py-2.5"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                onClick={handleSubmit(onSubmit)}
                                disabled={updateEventMutaion.isLoading || !isDirty}
                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 disabled:bg-green-400"
                            >
                                {updateEventMutaion.isLoading ? "Saving..." : "Save Changes"}
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Edit Mode Indicator */}
            {editMode && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                            />
                        </svg>
                        <span className="text-sm font-medium">You are in edit mode. Click Save to apply changes or Cancel to discard them.</span>
                    </div>
                </div>
            )}

            {/* Event Details Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                {/* Fieldset 1: Event Details */}
                <fieldset className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 sm:p-6 bg-white dark:bg-zinc-900">
                    <legend className="text-lg font-semibold text-gray-900 dark:text-white px-2 bg-white dark:bg-zinc-900">Event Details</legend>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        {/* Title */}
                        <div className="md:col-span-2">
                            <AdvanceTextInput label={"Event Title"} {...register("title")} error={errors.title?.message} disabled={!editMode} required />
                        </div>

                        {/* Category Dropdown */}
                        <div className="md:col-span-1">
                            <Controller
                                name="category_id"
                                control={control}
                                render={({ field }) => (
                                    <SearchableDropdown
                                        label={"Category"}
                                        disabled={!editMode}
                                        options={categoryOptions}
                                        placeholder="Select category"
                                        value={categoryOptions.find((opt) => opt.id === field.value)}
                                        onChange={(option) => {
                                            field.onChange(option ? option.id : null);
                                        }}
                                        error={errors.category_id?.message}
                                    />
                                )}
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Description</label>
                        <textarea
                            {...register("description")}
                            className="w-full border rounded-md p-3 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 disabled:bg-gray-100 dark:disabled:bg-zinc-800 disabled:text-gray-500 disabled:cursor-not-allowed"
                            rows={6}
                            placeholder="Enter detailed description of the event..."
                            disabled={!editMode}
                        />
                        {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div className="md:col-span-1">
                            <Controller
                                name="type_id"
                                control={control}
                                render={({ field }) => (
                                    <SearchableDropdown
                                        label={"Event Type"}
                                        disabled={!editMode}
                                        options={types}
                                        placeholder="Select event type"
                                        value={types.find((opt) => opt.id === field.value)}
                                        onChange={(option) => {
                                            field.onChange(option ? option.id : null);
                                        }}
                                        error={errors.type_id?.message}
                                    />
                                )}
                            />
                        </div>

                        <div className="md:col-span-1">
                            <Controller
                                name="is_scheduled"
                                control={control}
                                render={({ field }) => (
                                    <SearchableDropdown
                                        label={"Is Scheduled?"}
                                        disabled={!editMode}
                                        options={availableScheduledOptions}
                                        placeholder="Event scheduled or not"
                                        value={availableScheduledOptions.find((opt) => opt.id === field.value)}
                                        onChange={(option) => {
                                            field.onChange(option ? option.id : null);
                                        }}
                                        error={errors.is_scheduled?.message}
                                    />
                                )}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <AdvanceTextInput label="Chief Guest" {...register("chief_guest")} error={errors.chief_guest?.message} disabled={!editMode} />
                        <AdvanceTextInput label="Event Date" type="date" {...register("event_date")} error={errors.event_date?.message} required disabled={!editMode} />
                        <AdvanceTextInput label="Event Starts at" type="time" {...register("start_time")} error={errors.start_time?.message} disabled={!editMode} />
                        <AdvanceTextInput label="Event Ends AT" type="time" {...register("end_time")} error={errors.end_time?.message} disabled={!editMode} />
                    </div>
                </fieldset>

                {/* Fieldset 2: Event Coordinator Details */}
                <fieldset className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 sm:p-6 bg-white dark:bg-zinc-900">
                    <legend className="text-lg font-semibold text-gray-900 dark:text-white px-2 bg-white dark:bg-zinc-900">Event Coordinator Details</legend>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div className="md:col-span-2">
                            <AdvanceTextInput label={"Name"} {...register("contact_name")} error={errors.contact_name?.message} disabled={!editMode} placeholder="Enter Coordinator name" />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Contact"} {...register("contact_phone")} error={errors.contact_phone?.message} disabled={!editMode} placeholder="Enter phone no." />
                        </div>
                    </div>
                </fieldset>

                {/* Fieldset 3: Venue Details */}
                <fieldset className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 sm:p-6 bg-white dark:bg-zinc-900">
                    <legend className="text-lg font-semibold text-gray-900 dark:text-white px-2 bg-white dark:bg-zinc-900">Venue Details</legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        {/* State */}
                        <Controller
                            name="state_id"
                            control={control}
                            render={({ field }) => (
                                <SearchableDropdown
                                    label={"State"}
                                    options={geoLocation?.states || []}
                                    disabled={!editMode}
                                    value={geoLocation?.states?.find((opt) => opt.id === Number(field.value))}
                                    onChange={(option) => {
                                        field.onChange(option?.id || null);
                                        clearLocationFields("state");
                                    }}
                                    placeholder="Select State"
                                />
                            )}
                        />

                        {/* District */}
                        <Controller
                            name="district_id"
                            control={control}
                            render={({ field }) => (
                                <SearchableDropdown
                                    label={"District"}
                                    options={getDistricts()}
                                    disabled={!editMode || !watchedStateId}
                                    value={getDistricts().find((opt) => opt.id === Number(field.value))}
                                    onChange={(option) => {
                                        field.onChange(option?.id || null);
                                        clearLocationFields("district");
                                    }}
                                    placeholder={!watchedStateId ? "Select State first" : "Select District"}
                                />
                            )}
                        />

                        {/* Constituency */}
                        <Controller
                            name="constituency_id"
                            control={control}
                            render={({ field }) => (
                                <SearchableDropdown
                                    label={"Constituency"}
                                    options={getConstituencies()}
                                    disabled={!editMode || !watchedDistrictId}
                                    value={getConstituencies().find((opt) => opt.id === Number(field.value))}
                                    onChange={(option) => {
                                        field.onChange(option?.id || null);
                                        clearLocationFields("constituency");
                                    }}
                                    placeholder={!watchedDistrictId ? "Select District first" : "Select Constituency"}
                                />
                            )}
                        />

                        {/* Mandal */}
                        <Controller
                            name="mandal"
                            control={control}
                            render={({ field }) => (
                                <SearchableDropdown
                                    label="Mandal"
                                    disabled={!editMode || !watchedConstituencyId || boothsLoading || !booths.length}
                                    options={!editMode && watchedMandal ? [{ id: watchedMandal, name: watchedMandal }] : processedBoothData.mandals}
                                    value={!editMode && watchedMandal ? { id: watchedMandal, name: watchedMandal } : processedBoothData.mandals.find((m) => m.id === field.value)}
                                    onChange={(option) => {
                                        field.onChange(option?.id || null);
                                        if (editMode) clearLocationFields("mandal");
                                    }}
                                    placeholder={boothsLoading ? "Loading booths..." : !watchedConstituencyId ? "Select Constituency first" : !booths.length ? "No booths available" : "Select Mandal"}
                                />
                            )}
                        />

                        {/* Shaktikendra */}
                        <Controller
                            name="shaktikendra"
                            control={control}
                            render={({ field }) => (
                                <SearchableDropdown
                                    label="Shaktikendra"
                                    disabled={!editMode || !watchedMandal || boothsLoading || !booths.length}
                                    options={!editMode && watchedShaktikendra ? [{ id: watchedShaktikendra, name: watchedShaktikendra }] : processedBoothData.shaktikendras}
                                    value={
                                        !editMode && watchedShaktikendra ? { id: watchedShaktikendra, name: watchedShaktikendra } : processedBoothData.shaktikendras.find((s) => s.id === field.value)
                                    }
                                    onChange={(option) => {
                                        field.onChange(option?.id || null);
                                        clearLocationFields("shaktikendra");
                                    }}
                                    placeholder={!watchedMandal ? "Select Mandal first" : "Select Shaktikendra"}
                                />
                            )}
                        />

                        {/* Booth Name */}
                        <Controller
                            name="booth_name"
                            control={control}
                            render={({ field }) => (
                                <SearchableDropdown
                                    label="Booth Name"
                                    disabled={!editMode || !watchedShaktikendra || boothsLoading || !booths.length}
                                    options={!editMode && watchedBoothName ? [{ id: watchedBoothName, name: watchedBoothName }] : processedBoothData.boothNames}
                                    value={!editMode && watchedBoothName ? { id: watchedBoothName, name: watchedBoothName } : processedBoothData.boothNames.find((opt) => opt.id === field.value)}
                                    onChange={(option) => {
                                        field.onChange(option?.id || null);
                                        clearLocationFields("booth_name");
                                    }}
                                    placeholder={!watchedShaktikendra ? "Select Shaktikendra first" : "Select Booth Name"}
                                />
                            )}
                        />

                        {/* Booth Number */}
                        <Controller
                            name="booth_id"
                            control={control}
                            render={({ field }) => (
                                <SearchableDropdown
                                    label="Booth Number"
                                    disabled={!editMode || !watchedBoothName || boothsLoading || !booths.length}
                                    options={!editMode && watchedBoothId ? [{ id: watchedBoothId, name: watchedBoothNumber }] : processedBoothData.boothNumbers}
                                    value={
                                        !editMode && watchedBoothId
                                            ? { id: watchedBoothId, name: watchedBoothNumber }
                                            : processedBoothData.boothNumbers.find((opt) => String(opt.id) === String(field.value))
                                    }
                                    onChange={(option) => {
                                        field.onChange(option?.id || null);
                                    }}
                                    placeholder={!watchedBoothName ? "Select Booth Name first" : "Select Booth Number"}
                                    error={errors.booth_id?.message}
                                    required
                                />
                            )}
                        />

                        <AdvanceTextInput label={"Location"} {...register("location")} error={errors.location?.message} disabled={!editMode} placeholder="Enter Location" required />
                    </div>
                </fieldset>

                {/* Fieldset 4: Modification Details */}
                <fieldset className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 sm:p-6 bg-white dark:bg-zinc-900">
                    <legend className="text-lg font-semibold text-gray-900 dark:text-white px-2 bg-white dark:bg-zinc-900">Modification Details</legend>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Created By"} value={[data?.created_by_first_name, data?.created_by_last_name].join(" ") || ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Created At"} value={data?.created_at ? new Date(data.created_at).toLocaleString() : ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Updated By"} value={[data?.updated_by_first_name, data?.updated_by_last_name].join(" ") || ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Updated At"} value={data?.updated_at ? new Date(data.updated_at).toLocaleString() : ""} disabled />
                        </div>
                    </div>
                </fieldset>
            </form>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <ConfirmModal title="Delete Event" message="Are you sure you want to delete this event? This action cannot be undone." onConfirm={confirmDelete} onCancel={cancelDelete} />
            )}

            {/* Loading Overlay */}
            {(updateEventMutaion.isLoading || deleteEventMutaion.isLoading) && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-zinc-800 p-6 rounded-lg shadow-lg flex items-center gap-3">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                        <p className="text-gray-600 dark:text-gray-300">{updateEventMutaion.isLoading ? "Updating event..." : "Deleting event..."}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EventActions;
