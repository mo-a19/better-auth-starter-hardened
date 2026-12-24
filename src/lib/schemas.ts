import { z } from "zod";
import { passwordSchema } from "@/lib/password";

export const registerSchema = z.object({
  email: z.email({ message: "Invalid email address" }),
  password: passwordSchema,
  name: z.string().trim().min(2).max(100),
});

export type RegisterSchema = z.infer<typeof registerSchema>;
