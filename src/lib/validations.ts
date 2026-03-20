import { z } from 'zod'

// ─── Auth ──────────────────────────────────────────────────────────────────────

export const signUpSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password is too long'),
  display_name: z.string().min(2, 'Display name must be at least 2 characters').max(50),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30)
    .regex(/^[a-z0-9_]+$/, 'Only lowercase letters, numbers, and underscores allowed'),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to process your health-related data' }),
  }),
})

export type SignUpInput = z.infer<typeof signUpSchema>

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export type LoginInput = z.infer<typeof loginSchema>

// ─── Profile ───────────────────────────────────────────────────────────────────

export const profileSchema = z.object({
  display_name: z.string().min(2, 'Display name must be at least 2 characters').max(50),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30)
    .regex(/^[a-z0-9_]+$/, 'Only lowercase letters, numbers, and underscores allowed'),
  bio: z.string().max(280, 'Bio must be 280 characters or less').optional().or(z.literal('')),
  insulin_method: z.enum(['MDI', 'Pump']).optional().nullable(),
  cgm: z.boolean().optional().nullable(),
  years_with_t1d: z
    .number()
    .int()
    .min(0)
    .max(100)
    .optional()
    .nullable(),
  country: z.string().max(100).optional().nullable(),
})

export type ProfileInput = z.infer<typeof profileSchema>

// ─── Moment ────────────────────────────────────────────────────────────────────

export const momentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(140, 'Title is too long'),
  description: z.string().max(2000, 'Description is too long').optional().or(z.literal('')),
  category: z.enum([
    'Meal', 'Exercise', 'Hypo', 'Hyper', 'Night',
    'Stress', 'Travel', 'Experiment', 'Win', 'Question',
  ]),
  tags: z.string().optional(), // raw comma/space separated input
  privacy_level: z.enum(['Private', 'Friends', 'Community']),
  occurred_at: z.string().optional(),
  // Optional structured fields
  carbs: z.number().min(0).max(500).optional().nullable(),
  insulin_units: z.number().min(0).max(100).optional().nullable(),
  glucose_before: z.number().min(0).max(50).optional().nullable(),
  glucose_after: z.number().min(0).max(50).optional().nullable(),
  duration_minutes: z.number().int().min(0).max(1440).optional().nullable(),
  notes: z.string().max(500).optional().or(z.literal('')),
})

export type MomentInput = z.infer<typeof momentSchema>

// ─── Comment ───────────────────────────────────────────────────────────────────

export const commentSchema = z.object({
  body: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment is too long'),
})

export type CommentInput = z.infer<typeof commentSchema>

// ─── Privacy settings ──────────────────────────────────────────────────────────

export const privacySettingsSchema = z.object({
  account_visibility: z.enum(['public', 'private']),
})

export type PrivacySettingsInput = z.infer<typeof privacySettingsSchema>
