import React from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Controller } from "react-hook-form";
import toast from "react-hot-toast";

import { useAppContext } from "@/hooks/UseAppContext";
import { AdvanceTextInput, FormTextarea } from "@/components/ui/Input.jsx";
import SearchableDropdown from "@/components/ui/SearchableDropdown.jsx";
import { categoryModules } from "@/api/utils/constants.js";

const ComplaintDetails = ({ control, register, errors, isCreating }) => {
    const { axios, user } = useAppContext();

    // fetch categories for complaints
    // const { data: catRes, isLoading: catLoading } = useQuery({
    //     queryKey: ["categories-complaint"],
    //     queryFn: async () => {
    //         const { data } = await axios.get(`/api/v0/categories/${categoryModules.complaint}`);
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

    const categories = catRes?.data?.[0]?.children || [];

    // Format categories for SearchableDropdown
    const categoryOptions = categories.map((category) => ({
        id: category.id,
        name: category.name,
    }));

    return (
        <motion.fieldset className="border rounded-lg p-6 dark:border-zinc-600 bg-white dark:bg-black" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <legend className="px-2 text-lg font-semibold text-gray-700 dark:text-gray-200">Complaint Details</legend>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <AdvanceTextInput label="Title" {...register("title")} error={errors.title?.message} required disabled={isCreating} placeholder="Enter complaint title" />

                <Controller
                    control={control}
                    name="category_id"
                    render={({ field }) => (
                        <SearchableDropdown
                            required
                            label="Category"
                            options={categoryOptions}
                            value={categoryOptions.find((c) => c.id === Number(field.value)) || null}
                            onChange={(cat) => field.onChange(cat?.id || "")}
                            onClear={() => field.onChange("")}
                            error={errors.category_id?.message}
                            disabled={isCreating || catLoading}
                            placeholder={catLoading ? "Loading categories..." : "Select Category"}
                        />
                    )}
                />
            </div>

            <div className="col-span-full">
                <Controller
                    control={control}
                    name="description"
                    render={({ field }) => (
                        <FormTextarea
                            label="Description"
                            required
                            name="description"
                            value={field.value}
                            onChange={field.onChange}
                            rows={4}
                            disabled={isCreating}
                            placeholder="Enter detailed description of the complaint"
                        />
                    )}
                />
                {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
            </div>
        </motion.fieldset>
    );
};

export default ComplaintDetails;
