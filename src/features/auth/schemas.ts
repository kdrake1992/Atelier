import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'At least 8 characters'),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const signupSchema = loginSchema
  .extend({ confirm: z.string() })
  .refine((d) => d.password === d.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });
export type SignupValues = z.infer<typeof signupSchema>;

// Minimal create-profile (Milestone 0). The full wizard (location, hobbies +
// experience, gender, privacy, 18+ birthdate) lands in Milestone 1.
export const createProfileSchema = z.object({
  username: z
    .string()
    .regex(/^[A-Za-z0-9_]{3,30}$/, '3–30 letters, numbers, or underscores'),
  displayName: z.string().min(1, 'Required').max(50, 'Max 50 characters'),
});
export type CreateProfileValues = z.infer<typeof createProfileSchema>;
