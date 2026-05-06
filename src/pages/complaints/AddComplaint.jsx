import React, { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext";
import LocationDetails from "@/components/forms/LocationDetails";
import ComplaintDetails from "@/components/forms/ComplaintDetails";
import ComplainantDetails from "@/components/forms/ComplainantDetails";
import Attachments from "@/components/forms/Attachments";
import DebugErrors from "@/components/forms/DebugErrors";
import SubmitButton from "@/components/forms/SubmitButton";

import { complaintCreateSchema } from "@/schema/complaintSchema.js";
import { COMPLAINT_ENDPOINTS } from "@/api/utils/endpoints.js";

export default function AddComplaint() {
    const { axios } = useAppContext();
    const queryClient = useQueryClient();

    const {
        control,
        register,
        handleSubmit,
        setValue,
        reset,
        watch,
        setFocus,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(complaintCreateSchema),
        defaultValues: {
            title: "",
            category_id: "",
            description: "",
            state_id: "",
            district_id: "",
            constituency_id: "",
            mandal: "",
            shaktikendra: "",
            booth_name: "",
            booth_id: null,
            complainant_id: "",
            assigned_to: "",
            attachments: [],
        },
    });

    // Watch form values for dependencies
    const watchedStateId = watch("state_id");
    const watchedDistrictId = watch("district_id");
    const watchedConstituencyId = watch("constituency_id");

    // Field array for attachments
    const { fields, append, remove } = useFieldArray({ control, name: "attachments" });

    // Auto-focus first invalid field when errors update
    useEffect(() => {
        const firstError = Object.keys(errors)[0];
        if (firstError) setFocus(firstError);
    }, [errors, setFocus]);

    const createComplaint = useMutation({
        mutationFn: async (formData) => {
            const formDataToSend = new FormData();

            Object.keys(formData).forEach((key) => {
                if (key !== "attachments" && !!formData[key]) {
                    formDataToSend.append(key, formData[key]);
                }
            });

            formData.attachments.forEach((attachment, index) => {
                if (attachment.file) {
                    formDataToSend.append(`attachments`, attachment.file);
                }
            });

            const { data } = await axios.post(COMPLAINT_ENDPOINTS.FETCH_COMPLAINTS, formDataToSend, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            if (data.status !== "success") throw new Error(data.message || "Failed to create complaint");
            return data;
        },
        onSuccess: () => {
            toast.success("Complaint created successfully");
            queryClient.invalidateQueries({ queryKey: ["complaints"] });
            reset();
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || err.message || "Failed to create complaint");
        },
    });

    const isCreating = createComplaint.isLoading;

    const onSubmit = (formData) => {
        const hasErrors = Object.keys(errors).length > 0;
        if (hasErrors) {
            toast.error("Please fix the form errors before submitting");
            return;
        }

        createComplaint.mutate(formData);
    };

    return (
        <motion.form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} initial="hidden" animate="visible">
            {/* For Development Only */}
            {/* <DebugErrors errors={errors} /> */}
            <p className="text-3xl font-bold text-gt dark:text-wt">Create Complaint</p>
            {/* Complaint Details - Title, Category, Description */}
            <ComplaintDetails control={control} register={register} errors={errors} isCreating={isCreating} />
            {/* Location Details - State, District, Constituency, etc. */}
            <LocationDetails
                control={control}
                register={register}
                errors={errors}
                isCreating={isCreating}
                watch={watch}
                setValue={setValue}
                watchedStateId={watchedStateId}
                watchedDistrictId={watchedDistrictId}
                watchedConstituencyId={watchedConstituencyId}
            />
            {/* Complainant Details - Searchable dropdown for selecting person */}
            <ComplainantDetails control={control} errors={errors} isCreating={isCreating} watch={watch} />
            {/* Attachments Section */}
            <Attachments control={control} errors={errors} isCreating={isCreating} setValue={setValue} fields={fields} append={append} remove={remove} />
            {/* Submit Button */}
            <SubmitButton isCreating={isCreating} text="Add Complaint" loadingText="Adding ..." />
        </motion.form>
    );
}
