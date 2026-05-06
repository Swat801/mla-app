import { z } from "zod";
import { regex } from "@/api/utils/constants";

const attachmentSchema = z.object({
    file: z
        .instanceof(File, { message: "Please select a file" })
        .refine((file) => file.size <= 5 * 1024 * 1024, "File size must be less than 5MB")
        .refine((file) => {
            const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "video/mp4", "video/quicktime", "video/x-msvideo", "application/pdf"];
            return allowedTypes.includes(file.type);
        }, "Only JPG, JPEG, PNG, MP4, MOV, AVI, and PDF files are allowed"),
});

export const eventCreateSchema = z
    .object({
        title: z.string().trim().min(1, "Title is required").max(300, "Title must be less than 300 characters"),
        description: z.string().trim().max(5000, "Description must be less than 5000 characters"),
        event_date: z
            .string()
            .min(1, "Event date is required")
            .refine((date) => {
                if (!date) return false;
                const selectedDate = new Date(date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return !isNaN(selectedDate.getTime()) && selectedDate >= today;
            }, "Event date must be today or in the future"),
        start_time: z.string().regex(regex.timeRegex, "Invalid time format (HH:MM)").optional().or(z.literal("")),
        end_time: z.string().regex(regex.timeRegex, "Invalid time format (HH:MM)").optional().or(z.literal("")),
        is_scheduled: z.boolean().default(false),
        category_id: z.coerce.number().min(1, "Category is required"),
        type_id: z.coerce.number().min(1, "Event type is required"),
        booth_id: z.coerce.number().min(1, "Booth Number is required"),
        location: z.string().trim().min(1, "Location is required").max(512, "Location must be less than 512 characters"),
        contact_name: z.string().trim().max(150, "Contact name must be less than 150 characters").optional().or(z.literal("")),
        contact_phone: z.string().regex(regex.phoneRegex, "Please enter a valid 10-digit mobile number").optional().or(z.literal("")),
        chief_guest: z.string().trim().max(150, "Chief guest name must be less than 150 characters").optional().or(z.literal("")),
        attachments: z.array(attachmentSchema).max(10, "Maximum 10 attachments allowed").optional().default([]),
    })
    .refine(
        (data) => {
            if (data.start_time && data.end_time) {
                const start = new Date(`2000-01-01T${data.start_time}`);
                const end = new Date(`2000-01-01T${data.end_time}`);
                return end > start;
            }
            return true;
        },
        {
            message: "End time must be after start time",
            path: ["end_time"],
        }
    );

export const eventUpdateSchema = z
    .object({
        title: z.string().trim().min(1, "Title is required").max(300, "Title must be less than 300 characters"),
        description: z.string().trim().max(5000, "Description must be less than 5000 characters"),
        event_date: z
            .string()
            .min(1, "Event date is required")
            .refine((date) => {
                if (!date) return false;
                const selectedDate = new Date(date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return !isNaN(selectedDate.getTime()) && selectedDate >= today;
            }, "Event date must be today or in the future"),
        start_time: z.string().regex(regex.timeRegex, "Invalid time format (HH:MM)").optional().or(z.literal("")),
        end_time: z.string().regex(regex.timeRegex, "Invalid time format (HH:MM)").optional().or(z.literal("")),
        is_scheduled: z.coerce.number().min(1, "Schedule info is required"),
        category_id: z.coerce.number().min(1, "Category is required"),
        type_id: z.coerce.number().min(1, "Event type is required"),
        booth_id: z.coerce.number().min(1, "Booth Number is required"),
        location: z.string().trim().min(1, "Location is required").max(512, "Location must be less than 512 characters"),
        contact_name: z.string().trim().max(150, "Contact name must be less than 150 characters").optional().or(z.literal("")),
        contact_phone: z.string().regex(regex.phoneRegex, "Please enter a valid 10-digit mobile number").optional().or(z.literal("")),
        chief_guest: z.string().trim().max(150, "Chief guest name must be less than 150 characters").optional().or(z.literal("")),
        attachments: z.array(attachmentSchema).max(10, "Maximum 10 attachments allowed").optional().default([]),
    })
    .refine(
        (data) => {
            if (data.start_time && data.end_time) {
                const start = new Date(`2000-01-01T${data.start_time}`);
                const end = new Date(`2000-01-01T${data.end_time}`);
                return end > start;
            }
            return true;
        },
        {
            message: "End time must be after start time",
            path: ["end_time"],
        }
    );
