import { z } from "zod";

export const loginSchema = z.object({
    mobile: z.string().regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number."),
    password: z.string().min(8, "Password must be at least 8 characters long."),
});
