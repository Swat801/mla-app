import z from "zod";

import { fileExtensionPatterns } from "@/api/utils/constants.js";

const attachmentSchema = z.object({
    file: z
        .instanceof(File, { message: "Please select a file" })
        .refine((file) => file.size <= 5 * 1024 * 1024, "File size must be less than 5MB")
        .refine((file) => {
            const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
            return allowedTypes.includes(file.type);
        }, "Only JPG, JPEG, PNG and PDF files are allowed"),
});

export const complaintCreateSchema = z.object({
    title: z.string().trim().max(100, "Title can be max 100 chars").nonempty("Title is required"),
    category_id: z.number().positive("Select a valid category"),
    description: z.string().min(20, "Description must be at least 20 characters").max(250, "Description must be at most 250 characters"),
    // status_id: z.number().positive().optional(),
    complainant_id: z.number().positive("Complainant ID is required"),
    // assigned_to: z.number().positive().nullable().optional(),
    attachments: z.array(attachmentSchema).max(10, "Maximum 10 attachments allowed").optional().default([]),
});
