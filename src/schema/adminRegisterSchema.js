import { z } from "zod";

export const adminRegisterSchema = z.object({
    firstName: z
        .string({
            required_error: "First name is required",
            invalid_type_error: "First name must be a string",
        })
        .min(1, "First name is required"),

    lastName: z
        .string({
            required_error: "Last name is required",
            invalid_type_error: "Last name must be a string",
        })
        .min(1, "Last name is required"),

    email: z.email("Please enter a valid email address").refine((email) => email.length > 0, "Email is required"),

    password: z
        .string({
            required_error: "Password is required",
        })
        .min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
            message: "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character",
        }),

    phone: z.string({ required_error: "Mobile Number is required" }).regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number."),
});
