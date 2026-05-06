import React, { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import EventDetails from "@/components/forms/EventDetails";
import LocationDetails from "@/components/forms/LocationDetails";
import ContactDetails from "@/components/forms/ContactDetails";
import SubmitButton from "@/components/forms/SubmitButton";
// import Attachments from "@/components/forms/Attachments";
// import DebugErrors from "@/components/forms/DebugErrors";

import { eventCreateSchema } from "@/schema/eventSchema.js";
import { useCreateEvent } from "@/hooks/eventHooks";

export default function AddEvent() {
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
        resolver: zodResolver(eventCreateSchema),
        defaultValues: {
            title: "",
            category_id: "",
            type_id: "",
            description: "",
            event_date: "",
            start_time: "",
            end_time: "",
            is_scheduled: false,
            state_id: "",
            district_id: "",
            constituency_id: "",
            mandal: "",
            shaktikendra: "",
            booth_name: "",
            booth_id: null,
            location: "",
            contact_name: "",
            contact_phone: "",
            chief_guest: "",
            attachments: [],
        },
    });

    // Use the create event hook
    const createEventMutation = useCreateEvent();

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

    const onSubmit = (formData) => {
        const hasErrors = Object.keys(errors).length > 0;
        if (hasErrors) {
            toast.error("Please fix the form errors before submitting");
            return;
        }

        // Prepare data for submission
        const submitData = {
            ...formData,
            is_scheduled: true,
        };

        // Clean the data before sending - remove empty values and attachements
        const cleanData = {};

        Object.keys(submitData).forEach((key) => {
            if (key === "attachements") return;
            const value = submitData[key];

            if (key === "booth_id" && value === null) return;

            if (value !== null && value !== undefined && value !== "") {
                cleanData[key] = value;
            }
        });

        createEventMutation.mutate(cleanData, {
            onSuccess: () => {
                toast.success("Event created successfully");
                reset({
                    title: "",
                    category_id: "",
                    type_id: "",
                    description: "",
                    event_date: "",
                    start_time: "",
                    end_time: "",
                    is_scheduled: false,
                    state_id: "",
                    district_id: "",
                    constituency_id: "",
                    mandal: "",
                    shaktikendra: "",
                    booth_name: "",
                    booth_id: null,
                    location: "",
                    contact_name: "",
                    contact_phone: "",
                    chief_guest: "",
                    attachments: [],
                });
            },
        });
    };

    const isCreating = createEventMutation.isLoading;

    return (
        <motion.form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} initial="hidden" animate="visible">
            {/* only for development phase */}
            {/* <DebugErrors errors={errors} /> */}

            <p className="text-3xl font-bold text-gt dark:text-wt">Create Event</p>

            <EventDetails control={control} register={register} errors={errors} isCreating={isCreating} />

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

            <ContactDetails register={register} errors={errors} isCreating={isCreating} />

            <SubmitButton isCreating={isCreating} />
        </motion.form>
    );
}
