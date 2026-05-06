import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useForm, Controller } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext";
import { AdvanceTextInput } from "@/components/ui/Input";
import SearchableDropdown from "@/components/ui/SearchableDropdown";
import { Button } from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";

import { COMPLAINT_ENDPOINTS, CATEGORIES_ENDPOINTS } from "@/api/utils/endpoints.js";
import { complaintStatus, categoryModules } from "@/api/utils/constants.js";

const ComplaintActions = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { axios, user } = useAppContext();

    const [editMode, setEditMode] = useState(false);
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors, isDirty },
        watch,
    } = useForm({
        defaultValues: {
            title: "",
            description: "",
            status_id: null,
            category_id: null,
            assigned_to: null,
        },
    });

    // Watch form values for debugging
    const formValues = watch();

    // Fetch complaint categories
    // const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    //     queryKey: ["categories", "complaints"],
    //     queryFn: async () => {
    //         const { data } = await axios.get(`${CATEGORIES_ENDPOINTS.FETCH_CATEGORIES}/${categoryModules.complaint}`);
    //         if (data.status !== "success") throw new Error(data.message || "Failed to load categories");
    //         return data;
    //     },
    //     enabled: !!user,
    //     onError: (err) => toast.error(err.response?.data?.message || err.message || "Failed to load categories"),
    // });

    const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
        queryKey: ["categories-complaint"],
        queryFn: async () => {
            const res = await axios.get(`/api/v0/categories/${categoryModules.complaint}`);
            if (res.status !== 200) {
                throw new Error(res.data?.message || "Failed to load categories");
            }
            return res.data;
        },
        enabled: !!user,
        staleTime: 5 * 60 * 1000,
        cacheTime: 30 * 60 * 1000,
        retry: 1,
        onError: (err) => toast.error(err.response?.data?.message || err.message || "Failed to load categories"),
    });

    // Fetch complaint data
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["complaint", id],
        queryFn: async () => {
            const response = await axios.get(`${COMPLAINT_ENDPOINTS.FETCH_COMPLAINTS}/${id}`);

            if (response.data.status !== "success") {
                throw new Error(response.data.message || "Cannot fetch complaint");
            }
            return response.data.data;
        },
        enabled: !!user && !!id,
        retry: 1,
    });

    // Prepare categories for dropdown
    const categoryOptions =
        categoriesData?.data?.[0]?.children?.map((category) => ({
            id: category.id,
            name: category.name,
        })) || [];
    // Prepare status options for dropdown
    const statusOptions = complaintStatus.map((status) => ({
        id: status.id,
        name: status.name,
    }));

    // Use useEffect to reset form when data is available - FIXED VERSION
    useEffect(() => {
        if (data && categoriesData && !isDataLoaded) {
            // Find category ID from category name
            const categoryFromServer = data.category_name;
            const statusFromServer = data.status_code;
            let categoryId = null;
            let statusId = null;

            if (categoryFromServer && categoryOptions.length > 0) {
                const matchedCategory = categoryOptions.find((cat) => cat.name === categoryFromServer);
                categoryId = matchedCategory ? matchedCategory.id : null;
            }

            if (statusFromServer) {
                const matchedStatus = complaintStatus.find((sta) => sta.name === statusFromServer);
                statusId = matchedStatus ? matchedStatus.id : null;
            }

            const formData = {
                title: data.title || "",
                description: data.description || "",
                status_id: statusId,
                category_id: categoryId,
                assigned_to: data.assigned_to || null,
            };

            reset(formData);
            setIsDataLoaded(true);
        }
    }, [data, categoriesData, categoryOptions, reset, isDataLoaded]);

    // Update complaint mutation
    const updateComplaint = useMutation({
        mutationFn: async (formData) => {
            const { data } = await axios.put(`${COMPLAINT_ENDPOINTS.FETCH_COMPLAINTS}/${id}`, formData);
            if (data.status !== "success") throw new Error(data.message || "Cannot update complaint");
            return data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["complaint", id]);
            setEditMode(false);
            toast.success("Complaint updated successfully!");
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || err.message || "Failed to update complaint");
        },
    });

    // Delete complaint mutation
    const deleteComplaint = useMutation({
        mutationFn: async () => {
            const { data } = await axios.delete(`${COMPLAINT_ENDPOINTS.FETCH_COMPLAINTS}/${id}`, {
                data: {
                    complaint_ids: [id],
                },
            });
            if (data.status !== "success") throw new Error(data.message || "Cannot delete complaint");
            return data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["complaints"]);
            toast.success("Complaint deleted successfully!");
            navigate("/complaints");
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || err.message || "Failed to delete complaint");
        },
    });

    //
    const handleCancel = () => {
        if (data && categoriesData) {
            const categoryFromServer = data.category_name;
            const statusFromServer = data.status_code;
            let categoryId = null;
            let statusId = null;

            if (categoryFromServer && categoryOptions.length > 0) {
                const matchedCategory = categoryOptions.find((cat) => cat.name === categoryFromServer);
                categoryId = matchedCategory ? matchedCategory.id : null;
            }

            if (statusFromServer) {
                const matchedStatus = complaintStatus.find((sta) => sta.name === statusFromServer.toLowerCase());
                statusId = matchedStatus ? matchedStatus.id : null;
            }

            const resetFormData = {
                title: data.title || "",
                description: data.description || "",
                status_id: statusId,
                category_id: categoryId,
                assigned_to: data.assigned_to || null,
            };

            reset(resetFormData);
        }
        setEditMode(false);
    };

    const onSubmit = (values) => {
        updateComplaint.mutate(values);
    };

    const handleEdit = () => {
        setEditMode(true);
    };

    const handleDelete = () => {
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        deleteComplaint.mutate();
        setShowDeleteModal(false);
    };

    const cancelDelete = () => {
        setShowDeleteModal(false);
    };

    const handleBack = () => {
        navigate("/complaints");
    };

    if (isLoading || categoriesLoading) {
        return (
            <div className="flex items-center justify-center min-h-64">
                <div className="text-center">
                    <p className="text-gray-500 text-lg mb-4">Loading complaint details...</p>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-64 gap-4">
                <p className="text-red-500 text-lg">Failed to load complaint</p>
                <p className="text-gray-500 text-sm">{error?.message}</p>
                <Button variant="primary" onClick={() => navigate("/complaints")}>
                    Back to Complaints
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
                        <button onClick={handleBack} className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors" title="Back to complaints">
                            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                        <div>
                            <p className="text-2xl sm:text-3xl font-bold text-gt dark:text-wt">Manage Complaint</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Complaint ID: {id}</p>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                    {!editMode ? (
                        <>
                            <Button type="button" variant="primary" onClick={handleEdit} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5">
                                Edit Complaint
                            </Button>
                            <Button type="button" variant="danger" onClick={handleDelete} disabled={deleteComplaint.isLoading} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5">
                                {deleteComplaint.isLoading ? "Deleting..." : "Delete"}
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                type="button"
                                onClick={handleCancel}
                                disabled={updateComplaint.isLoading}
                                className="bg-gray-500 hover:bg-gray-600 dark:bg-zinc-600 dark:hover:bg-zinc-700 text-white px-6 py-2.5"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                onClick={handleSubmit(onSubmit)}
                                disabled={updateComplaint.isLoading || !isDirty}
                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 disabled:bg-green-400"
                            >
                                {updateComplaint.isLoading ? "Saving..." : "Save Changes"}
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

            {/* Complaint Details Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                {/* Fieldset 1: Complaint Details */}
                <fieldset className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 sm:p-6 bg-white dark:bg-zinc-900">
                    <legend className="text-lg font-semibold text-gray-900 dark:text-white px-2 bg-white dark:bg-zinc-900">Complaint Details</legend>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        {/* Title */}
                        <div className="md:col-span-2">
                            <AdvanceTextInput label={"Complaint Title"} {...register("title", { required: "Title is required" })} error={errors.title?.message} disabled={!editMode} required />
                        </div>

                        {/* Category Dropdown */}
                        <div className="md:col-span-1">
                            <Controller
                                name="category_id"
                                control={control}
                                render={({ field }) => (
                                    <SearchableDropdown
                                        label={"Category"}
                                        value={categoryOptions.find((opt) => opt.id === field.value)}
                                        onChange={(option) => {
                                            const selectedId = option ? option.id : null;
                                            field.onChange(selectedId);
                                        }}
                                        disabled={!editMode}
                                        options={categoryOptions}
                                        placeholder="Select category"
                                    />
                                )}
                            />
                        </div>

                        {/* Status Dropdown */}
                        <div className="md:col-span-1">
                            <Controller
                                name="status_id"
                                control={control}
                                render={({ field }) => (
                                    <SearchableDropdown
                                        label={"Status"}
                                        value={statusOptions.find((opt) => opt.id === field.value)}
                                        onChange={(option) => {
                                            const selectedId = option ? option.id : null;
                                            field.onChange(selectedId);
                                        }}
                                        disabled={!editMode}
                                        options={statusOptions}
                                        placeholder="Select status"
                                    />
                                )}
                            />
                        </div>

                        {/* Read-only fields */}
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Issue Date"} value={data?.issue_at ? new Date(data.issue_at).toLocaleDateString() : ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Complainant Name"} value={data?.complainant_name || ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Complainant Phone"} value={data?.complainant_phone || ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Complainant Email"} value={data?.complainant_email || ""} disabled />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Description {editMode && <span className="text-red-500">*</span>}</label>
                        <textarea
                            {...register("description", { required: editMode ? "Description is required" : false })}
                            className="w-full border rounded-md p-3 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 disabled:bg-gray-100 dark:disabled:bg-zinc-800 disabled:text-gray-500 disabled:cursor-not-allowed"
                            rows={6}
                            placeholder="Enter detailed description of the complaint..."
                            disabled={!editMode}
                        />
                        {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
                    </div>
                </fieldset>

                {/* Fieldset 2: Assigned To */}
                <fieldset className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 sm:p-6 bg-white dark:bg-zinc-900">
                    <legend className="text-lg font-semibold text-gray-900 dark:text-white px-2 bg-white dark:bg-zinc-900">Assigned To</legend>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Assigned To ID"} {...register("assigned_to")} disabled={!editMode} placeholder="Enter user ID" />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Assigned To Name"} value={data?.assigned_to_name || ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Assigned To Phone"} value={data?.assigned_to_phone || ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Assigned To Email"} value={data?.assigned_to_email || ""} disabled />
                        </div>
                    </div>
                </fieldset>

                {/* Fieldset 3: Registration Details */}
                <fieldset className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 sm:p-6 bg-white dark:bg-zinc-900">
                    <legend className="text-lg font-semibold text-gray-900 dark:text-white px-2 bg-white dark:bg-zinc-900">Registration Details</legend>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Registered By"} value={data?.registered_by_name || ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Registered By Phone"} value={data?.registered_by_phone || ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Registered By Email"} value={data?.registered_by_email || ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Created At"} value={data?.created_at ? new Date(data.created_at).toLocaleString() : ""} disabled />
                        </div>
                        <div className="md:col-span-1">
                            <AdvanceTextInput label={"Updated At"} value={data?.updated_at ? new Date(data.updated_at).toLocaleString() : ""} disabled />
                        </div>
                    </div>
                </fieldset>
            </form>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <ConfirmModal title="Delete Complaint" message="Are you sure you want to delete this complaint? This action cannot be undone." onConfirm={confirmDelete} onCancel={cancelDelete} />
            )}

            {/* Loading Overlay */}
            {(updateComplaint.isLoading || deleteComplaint.isLoading) && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-zinc-800 p-6 rounded-lg shadow-lg flex items-center gap-3">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                        <p className="text-gray-600 dark:text-gray-300">{updateComplaint.isLoading ? "Updating complaint..." : "Deleting complaint..."}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ComplaintActions;
