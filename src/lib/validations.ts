import { z } from "zod";

// ============================================
// AUTHENTICATION
// ============================================

export const signUpSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
});

export const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// ============================================
// COACH ONBOARDING
// ============================================

export const coachOnboardingSchema = z.object({
  // Profile
  name: z.string().min(2, "Name must be at least 2 characters"),
  bio: z
    .string()
    .min(50, "Bio must be at least 50 characters")
    .max(500, "Bio must be less than 500 characters")
    .optional(),
  specialties: z
    .array(z.string())
    .min(1, "Select at least one specialty")
    .max(5, "Maximum 5 specialties"),
  credentials: z.array(z.string()).optional(),
  phone: z.string().optional(),
  location: z.string().optional(),

  // Subdomain
  subdomain: z
    .string()
    .min(3, "Subdomain must be at least 3 characters")
    .max(63, "Subdomain must be less than 63 characters")
    .regex(
      /^[a-z0-9]([a-z0-9-]{1,61}[a-z0-9])?$/,
      "Subdomain can only contain lowercase letters, numbers, and hyphens"
    ),

  // Branding
  brandColors: z
    .object({
      primary: z.string().regex(/^#[0-9A-F]{6}$/i, "Invalid color hex"),
      secondary: z.string().regex(/^#[0-9A-F]{6}$/i, "Invalid color hex"),
      accent: z.string().regex(/^#[0-9A-F]{6}$/i, "Invalid color hex"),
    })
    .optional(),
});

// ============================================
// CLIENT MANAGEMENT
// ============================================

export const createClientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),

  // Demographics
  age: z.number().min(13).max(120).optional(),
  gender: z.enum(["male", "female", "other", "prefer-not-to-say"]).optional(),
  height: z.number().positive().optional(), // cm
  startWeight: z.number().positive().optional(), // kg or lbs

  // Goals
  goalType: z
    .enum([
      "weight-loss",
      "muscle-gain",
      "performance",
      "wellness",
      "rehabilitation",
      "other",
    ])
    .optional(),
  goalTarget: z.number().optional(),
  goalTimeline: z.string().optional(), // "12 weeks", "6 months"

  // Medical
  injuries: z.array(z.string()).optional(),
  conditions: z.array(z.string()).optional(),
  medications: z.array(z.string()).optional(),

  // Notes & Tags
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const updateClientSchema = createClientSchema.partial();

// ============================================
// SESSION LOGGING
// ============================================

export const exerciseSchema = z.object({
  name: z.string().min(1, "Exercise name is required"),
  sets: z.number().int().positive().optional(),
  reps: z.number().int().positive().optional(),
  weight: z.number().positive().optional(),
  unit: z.enum(["lbs", "kg"]).optional(),
  duration: z.number().positive().optional(), // minutes or seconds
  distance: z.number().positive().optional(), // km or miles
  notes: z.string().optional(),
});

export const createSessionSchema = z.object({
  clientId: z.string().cuid("Invalid client ID"),
  date: z.date().or(z.string().datetime()),
  type: z.enum(["strength", "cardio", "nutrition", "check-in", "other"]),
  duration: z.number().int().positive().optional(), // minutes
  exercises: z.array(exerciseSchema).optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

// ============================================
// METRICS & MEASUREMENTS
// ============================================

export const createMetricSchema = z.object({
  clientId: z.string().cuid("Invalid client ID"),
  date: z.date().or(z.string().datetime()),

  // Body metrics
  weight: z.number().positive().optional(),
  bodyFat: z.number().min(0).max(100).optional(), // percentage
  muscleMass: z.number().positive().optional(),

  // Measurements
  chest: z.number().positive().optional(),
  waist: z.number().positive().optional(),
  hips: z.number().positive().optional(),
  leftArm: z.number().positive().optional(),
  rightArm: z.number().positive().optional(),
  leftThigh: z.number().positive().optional(),
  rightThigh: z.number().positive().optional(),

  // Custom metrics (1-10 scale)
  energy: z.number().min(1).max(10).optional(),
  sleep: z.number().min(1).max(10).optional(),
  stress: z.number().min(1).max(10).optional(),
  adherence: z.number().min(0).max(100).optional(), // percentage

  notes: z.string().optional(),
});

// ============================================
// PROGRESS PHOTOS
// ============================================

export const createProgressPhotoSchema = z.object({
  clientId: z.string().cuid("Invalid client ID"),
  date: z.date().or(z.string().datetime()),
  type: z.enum(["front", "side", "back", "other"]),
  url: z.string().url("Invalid photo URL"),
  notes: z.string().optional(),
});

// ============================================
// AI INSIGHTS
// ============================================

export const createInsightSchema = z.object({
  coachId: z.string().cuid("Invalid coach ID"),
  type: z.enum(["PATTERN", "RECOMMENDATION", "PREDICTION", "WARNING"]),
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters"),
  confidence: z.number().min(0).max(1),
  metadata: z.record(z.any()).optional(),
});

// ============================================
// COACH PROFILE UPDATES
// ============================================

export const updateCoachProfileSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().min(50).max(500).optional(),
  specialties: z.array(z.string()).min(1).max(5).optional(),
  credentials: z.array(z.string()).optional(),
  phone: z.string().optional(),
  website: z.string().url().optional(),
  location: z.string().optional(),
  logo: z.string().url().optional(),
  coverImage: z.string().url().optional(),
  socialLinks: z
    .object({
      instagram: z.string().url().optional(),
      facebook: z.string().url().optional(),
      youtube: z.string().url().optional(),
      twitter: z.string().url().optional(),
      linkedin: z.string().url().optional(),
      website: z.string().url().optional(),
    })
    .optional(),
  brandColors: z
    .object({
      primary: z.string().regex(/^#[0-9A-F]{6}$/i),
      secondary: z.string().regex(/^#[0-9A-F]{6}$/i),
      accent: z.string().regex(/^#[0-9A-F]{6}$/i),
    })
    .optional(),
  timezone: z.string().optional(),
  emailNotifications: z.boolean().optional(),
});

// ============================================
// API RESPONSE TYPES
// ============================================

export const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z
    .object({
      message: z.string(),
      code: z.string().optional(),
    })
    .optional(),
});

// Export inferred types
export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type CoachOnboardingInput = z.infer<typeof coachOnboardingSchema>;
export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type CreateMetricInput = z.infer<typeof createMetricSchema>;
export type CreateProgressPhotoInput = z.infer<typeof createProgressPhotoSchema>;
export type CreateInsightInput = z.infer<typeof createInsightSchema>;
export type UpdateCoachProfileInput = z.infer<typeof updateCoachProfileSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;
