import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const phoneRegex = /^[+\d][\d\s()-]{7,20}$/;

export const registerSchema = z.object({
  fullName: z.string().min(3, "Full name is required."),
  email: z.string().email("Enter a valid email."),
  phone: z.string().regex(phoneRegex, "Enter a valid phone number."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Include at least one uppercase letter.")
    .regex(/[a-z]/, "Include at least one lowercase letter.")
    .regex(/\d/, "Include at least one number.")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const onboardingSchema = z.object({
  sport: z.string().min(2),
  position: z.string().min(2),
  age: z.coerce.number().min(10).max(40),
  heightCm: z.coerce.number().min(120).max(240),
  weightKg: z.coerce.number().min(35).max(180),
  goal: z.string().min(10),
  struggles: z.array(z.string()).min(1),
  schoolStart: z.string().regex(timeRegex),
  schoolEnd: z.string().regex(timeRegex),
  trainingDays: z.array(z.string()).min(1),
  trainingTime: z.string().regex(timeRegex).optional().or(z.literal("")),
  goesToGym: z.boolean(),
  workoutDays: z.array(z.string()),
  hasCompetitions: z.boolean(),
  sleepHours: z.coerce.number().min(4).max(12),
  nutritionRating: z.coerce.number().min(1).max(10),
  waterLiters: z.coerce.number().min(0.5).max(8),
  motivationLevel: z.coerce.number().min(1).max(10),
  improveFirst: z.string().min(2),
  schoolStress: z.coerce.number().min(1).max(10),
  freeTimeHours: z.coerce.number().min(0).max(10),
  helpAreas: z.array(z.string()).min(1),
  injuryHistory: z.string().optional().or(z.literal("")),
  recoveryHabits: z.array(z.string()),
  confidenceLevel: z.coerce.number().min(1).max(10),
  consistencyLevel: z.coerce.number().min(1).max(10),
  timeManagementStruggles: z.array(z.string()),
  equipmentAccess: z.string().min(2),
  sleepQuality: z.coerce.number().min(1).max(10),
  matchFrequency: z.string().min(2),
  currentRoutineQuality: z.coerce.number().min(1).max(10),
  shortTermGoal: z.string().min(5),
  longTermGoal: z.string().min(5)
});

export const trackingSchema = z.object({
  date: z.string(),
  trainingSummary: z.string().min(3),
  trainingType: z.string().min(2),
  durationMinutes: z.coerce.number().min(0).max(360),
  intensity: z.coerce.number().min(1).max(10),
  mood: z.coerce.number().min(1).max(10),
  energyLevel: z.coerce.number().min(1).max(10),
  motivationLevel: z.coerce.number().min(1).max(10),
  sleepHours: z.coerce.number().min(0).max(14),
  sleepQuality: z.coerce.number().min(1).max(10),
  waterLiters: z.coerce.number().min(0).max(10),
  mealsSummary: z.string().min(3),
  recoveryWork: z.string().min(2),
  notes: z.string().optional().or(z.literal("")),
  sorenessLevel: z.coerce.number().min(1).max(10),
  discomfortNotes: z.string().optional().or(z.literal("")),
  schoolStress: z.coerce.number().min(1).max(10),
  gamePerformance: z.string().optional().or(z.literal(""))
});

export const scheduleItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2),
  category: z.string().min(2),
  dayOfWeek: z.string().min(2),
  startTime: z.string().regex(timeRegex),
  endTime: z.string().regex(timeRegex),
  description: z.string().optional().or(z.literal("")),
  source: z.enum(["AI", "MANUAL"]).default("MANUAL")
});

export const adminContentSchema = z.object({
  key: z.string().min(2),
  type: z.string().min(2),
  title: z.string().min(2),
  body: z.string().min(2),
  imageUrl: z.string().optional().or(z.literal("")),
  isEnabled: z.boolean().default(true),
  metadata: z.union([z.record(z.any()), z.array(z.any()), z.null()]).optional()
});

export const onboardingQuestionSchema = z.object({
  slug: z.string().min(2),
  label: z.string().min(2),
  description: z.string().optional().or(z.literal("")),
  type: z.string().min(2),
  step: z.coerce.number().min(1).max(6),
  sortOrder: z.coerce.number().min(1),
  required: z.boolean().default(true),
  isEnabled: z.boolean().default(true),
  options: z.union([z.array(z.string()), z.null()]).optional()
});
