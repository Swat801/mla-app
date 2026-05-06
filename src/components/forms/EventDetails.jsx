// components/forms/EventDetails.jsx
import React from "react";
import { Controller } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext";
import { MotionFormSection } from "./FormFieldSetVarients";
import { itemVariants } from "@/api/utils/constants";
import { AdvanceTextInput } from "@/components/ui/Input";
import SearchableDropdown from "@/components/ui/SearchableDropdown";
import { categoryModules, types } from "@/api/utils/constants";

const EventDetails = ({ control, register, errors, isCreating }) => {
    const { axios, user } = useAppContext();

    // Fetch categories for events
    // const { data: catRes, isLoading: catLoading } = useQuery({
    //     queryKey: ["categories-event"],
    //     queryFn: async () => {
    //         const { data } = await axios.get(`/api/v0/categories/${categoryModules.event}`);
    //         if (data.status !== "success") throw new Error(data.message || "Failed to load categories");
    //         return data;
    //     },
    //     enabled: !!user,
    //     staleTime: 5 * 60 * 1000,
    //     cacheTime: 30 * 60 * 1000,
    //     retry: 1,
    //     onError: (err) => toast.error(err.response?.data?.message || err.message || "Failed to load categories"),
    // });

    const { data: catRes, isLoading: catLoading } = useQuery({
        queryKey: ["categories-event"],
        queryFn: async () => {
            const res = await axios.get(`/api/v0/categories/${categoryModules.event}`);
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

    const categories = catRes?.data?.[0]?.children || [];

    return (
        <MotionFormSection title="Event Details" description="Fill in basic information about the event such as title, category, type, and timings." variants={itemVariants}>
            {/* Event title  */}
            <AdvanceTextInput label="Title" {...register("title")} error={errors.title?.message} required disabled={isCreating} />

            {/* Event Category */}
            <Controller
                control={control}
                name="category_id"
                render={({ field }) => (
                    <SearchableDropdown
                        required
                        label="Category"
                        options={categories}
                        value={categories.find((c) => c.id === Number(field.value)) || null}
                        onChange={(cat) => field.onChange(cat?.id || "")}
                        onClear={() => field.onChange("")}
                        error={errors.category_id?.message}
                        disabled={isCreating || catLoading}
                        placeholder={catLoading ? "Loading categories..." : "Select Category"}
                    />
                )}
            />

            <Controller
                control={control}
                name="type_id"
                render={({ field }) => (
                    <SearchableDropdown
                        required
                        label="Event Type"
                        options={types}
                        value={types.find((t) => t.id === Number(field.value)) || null}
                        onChange={(t) => field.onChange(t?.id || "")}
                        onClear={() => field.onChange("")}
                        error={errors.type_id?.message}
                        disabled={isCreating}
                        placeholder="Select Event Type"
                    />
                )}
            />

            <AdvanceTextInput label="Event Date" type="date" {...register("event_date")} error={errors.event_date?.message} required disabled={isCreating} />
            <AdvanceTextInput label="Start Time" type="time" {...register("start_time")} error={errors.start_time?.message} disabled={isCreating} />
            <AdvanceTextInput label="End Time" type="time" {...register("end_time")} error={errors.end_time?.message} disabled={isCreating} />
            <AdvanceTextInput label="Chief Guest" {...register("chief_guest")} error={errors.chief_guest?.message} required disabled={isCreating} />

            {/* Description Textarea - spans full width */}
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Description</label>
                <textarea
                    {...register("description")}
                    disabled={isCreating}
                    className="w-full border rounded-md p-2 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                    rows={4}
                    placeholder="Enter event description"
                />
                {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
            </div>
        </MotionFormSection>
    );
};

export default EventDetails;
