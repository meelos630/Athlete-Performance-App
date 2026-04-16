import { ScheduleSource } from "@prisma/client";
import OpenAI from "openai";

import { prisma } from "@/lib/db";
import { weekdays } from "@/lib/defaults";

type AthleteProfilePayload = {
  sport: string;
  position: string;
  age: number;
  heightCm: number;
  weightKg: number;
  goal: string;
  struggles: string[];
  schoolStart: string;
  schoolEnd: string;
  trainingDays: string[];
  trainingTime: string | null;
  goesToGym: boolean;
  workoutDays: string[];
  hasCompetitions: boolean;
  sleepHours: number;
  nutritionRating: number;
  waterLiters: number;
  motivationLevel: number;
  improveFirst: string;
  schoolStress: number;
  freeTimeHours: number;
  helpAreas: string[];
  injuryHistory: string | null;
  recoveryHabits: string[];
  confidenceLevel: number;
  consistencyLevel: number;
  timeManagementStruggles: string[];
  equipmentAccess: string;
  sleepQuality: number;
  matchFrequency: string;
  currentRoutineQuality: number;
  shortTermGoal: string;
  longTermGoal: string;
};

export type GeneratedPlan = {
  summary: string;
  weeklySchedule: Array<{
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    title: string;
    category: string;
    description: string;
  }>;
  trainingRecommendations: string[];
  recoverySuggestions: string[];
  nutritionGuidance: string[];
  habitAdvice: string[];
  motivationSupport: string[];
  dailyFocusTasks: string[];
  performanceInsights: string[];
  improvementAreas: string[];
};

function toHalfHour(time: string, fallback = "17:00") {
  const [hour, minute] = (time || fallback).split(":").map(Number);
  const roundedMinute = minute >= 30 ? "30" : "00";
  return `${String(hour).padStart(2, "0")}:${roundedMinute}`;
}

function addHours(time: string, hours: number) {
  const [h, m] = time.split(":").map(Number);
  const date = new Date(2000, 0, 1, h, m);
  date.setHours(date.getHours() + hours);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function buildFallbackSchedule(profile: AthleteProfilePayload) {
  const trainingStart = toHalfHour(profile.trainingTime || "17:00");
  const schoolDays = weekdays.slice(0, 5);
  const uniqueWorkoutDays = Array.from(new Set(profile.workoutDays));
  const schedule = [
    ...weekdays.map((day) => ({
      dayOfWeek: day,
      startTime: "22:30",
      endTime: "06:30",
      title: "Sleep target",
      category: "Recovery",
      description: "Protect recovery with a consistent sleep window."
    })),
    ...schoolDays.map((day) => ({
      dayOfWeek: day,
      startTime: profile.schoolStart,
      endTime: profile.schoolEnd,
      title: "School",
      category: "School",
      description: "Academic block to anchor the rest of the day."
    })),
    ...profile.trainingDays.map((day) => ({
      dayOfWeek: day,
      startTime: trainingStart,
      endTime: addHours(trainingStart, 2),
      title: `${profile.sport} training`,
      category: "Training",
      description: `Skill and team work for a ${profile.position.toLowerCase()} role.`
    })),
    ...uniqueWorkoutDays
      .filter((day) => !profile.trainingDays.includes(day))
      .map((day) => ({
        dayOfWeek: day,
        startTime: "18:00",
        endTime: "19:15",
        title: "Strength or mobility session",
        category: "Gym",
        description: profile.goesToGym
          ? "Focused strength session with form-first intent."
          : "Bodyweight power, mobility, and stability session."
      })),
    {
      dayOfWeek: "Sunday",
      startTime: "19:30",
      endTime: "20:00",
      title: "Weekly reset",
      category: "Planning",
      description: "Review school deadlines, training targets, and recovery priorities."
    }
  ];

  if (profile.hasCompetitions) {
    schedule.push({
      dayOfWeek: "Saturday",
      startTime: "10:00",
      endTime: "12:00",
      title: "Competition or match prep",
      category: "Competition",
      description: "Game-day focus with light prep and a strong recovery routine afterward."
    });
  }

  return schedule;
}

function buildFallbackPlan(profile: AthleteProfilePayload): GeneratedPlan {
  const workloadPressure = profile.schoolStress >= 7 ? "high" : "manageable";
  const schedule = buildFallbackSchedule(profile);

  return {
    summary: `You are balancing ${profile.sport.toLowerCase()} with a ${workloadPressure} school load. The biggest lever now is a repeatable weekly structure that protects sleep, keeps hydration steady, and limits low-energy decision making after school.`,
    weeklySchedule: schedule,
    trainingRecommendations: [
      `Keep ${profile.trainingDays.length} quality ${profile.sport.toLowerCase()} sessions and focus each one on a single intention for your ${profile.position.toLowerCase()} role.`,
      "On non-team days, choose one gym or mobility session instead of trying to do everything.",
      "Use energy and soreness logs to avoid turning every session into maximum intensity."
    ],
    recoverySuggestions: [
      "Lock a consistent bedtime window and start winding down 45 minutes before sleep.",
      "Add a 10-minute post-session recovery block for stretching, breathing, or light walking.",
      profile.injuryHistory
        ? "Track discomfort trends and reduce load when soreness rises for multiple days in a row."
        : "Use soreness tracking to spot when you need a lighter day."
    ],
    nutritionGuidance: [
      "Build each main meal around protein, carbohydrates for training fuel, and one fruit or vegetable source.",
      `Raise hydration to at least ${Math.max(profile.waterLiters, 2.5).toFixed(1)}L on training days.`,
      "Prepare one reliable snack for school so you do not enter training under-fueled."
    ],
    habitAdvice: [
      "Pack gear the night before training days.",
      "Use a 3-task daily checklist: school priority, training priority, recovery priority.",
      "Plan tomorrow before your evening wind-down."
    ],
    motivationSupport: [
      "Motivation matters less when your schedule already decides the next best step.",
      "Low-energy days still count if you complete the basics.",
      "Confidence grows when you keep promises to yourself for 7 straight days, not one perfect day."
    ],
    dailyFocusTasks: [
      "Drink water before lunch.",
      "Finish one important school task before practice.",
      "Log your day within 5 minutes before sleep."
    ],
    performanceInsights: [
      `Your current self-rating suggests ${profile.improveFirst.toLowerCase()} is the most immediate unlock.`,
      `The combination of ${profile.struggles.slice(0, 2).join(" and ").toLowerCase()} is likely affecting consistency more than talent.`,
      "The app should help reduce friction, not just track numbers."
    ],
    improvementAreas: [...profile.helpAreas.slice(0, 4), "Sleep consistency", "Weekly planning discipline"].slice(0, 6)
  };
}

function normalizePlan(input: Partial<GeneratedPlan>, fallback: GeneratedPlan): GeneratedPlan {
  return {
    summary: input.summary || fallback.summary,
    weeklySchedule:
      input.weeklySchedule?.length
        ? input.weeklySchedule.map((item) => ({
            dayOfWeek: item.dayOfWeek || "Monday",
            startTime: item.startTime || "17:00",
            endTime: item.endTime || "18:00",
            title: item.title || "Focus block",
            category: item.category || "Training",
            description: item.description || "Planned performance-support block."
          }))
        : fallback.weeklySchedule,
    trainingRecommendations: input.trainingRecommendations?.length
      ? input.trainingRecommendations
      : fallback.trainingRecommendations,
    recoverySuggestions: input.recoverySuggestions?.length
      ? input.recoverySuggestions
      : fallback.recoverySuggestions,
    nutritionGuidance: input.nutritionGuidance?.length
      ? input.nutritionGuidance
      : fallback.nutritionGuidance,
    habitAdvice: input.habitAdvice?.length ? input.habitAdvice : fallback.habitAdvice,
    motivationSupport: input.motivationSupport?.length ? input.motivationSupport : fallback.motivationSupport,
    dailyFocusTasks: input.dailyFocusTasks?.length ? input.dailyFocusTasks : fallback.dailyFocusTasks,
    performanceInsights: input.performanceInsights?.length
      ? input.performanceInsights
      : fallback.performanceInsights,
    improvementAreas: input.improvementAreas?.length ? input.improvementAreas : fallback.improvementAreas
  };
}

export async function generateAthletePlan(profile: AthleteProfilePayload): Promise<GeneratedPlan> {
  const fallbackPlan = buildFallbackPlan(profile);
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return fallbackPlan;
  }

  const openai = new OpenAI({ apiKey });
  const promptBlock = await prisma.adminContent.findUnique({
    where: { key: "ai.prompt" }
  });

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            promptBlock?.body ||
            "You are a performance planning assistant for young athletes. Give motivating, practical, non-medical guidance."
        },
        {
          role: "user",
          content: JSON.stringify({
            athleteProfile: profile,
            outputShape: {
              summary: "string",
              weeklySchedule: [
                {
                  dayOfWeek: "Monday",
                  startTime: "16:00",
                  endTime: "17:00",
                  title: "Training title",
                  category: "Training",
                  description: "Why this block matters"
                }
              ],
              trainingRecommendations: ["string"],
              recoverySuggestions: ["string"],
              nutritionGuidance: ["string"],
              habitAdvice: ["string"],
              motivationSupport: ["string"],
              dailyFocusTasks: ["string"],
              performanceInsights: ["string"],
              improvementAreas: ["string"]
            }
          })
        }
      ]
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) return fallbackPlan;

    const parsed = JSON.parse(content) as Partial<GeneratedPlan>;
    return normalizePlan(parsed, fallbackPlan);
  } catch {
    return fallbackPlan;
  }
}

export async function refreshAthletePlan(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { athleteProfile: true }
  });

  if (!user?.athleteProfile) {
    throw new Error("Athlete profile not found.");
  }

  const profile = user.athleteProfile;
  const plan = await generateAthletePlan({
    sport: profile.sport,
    position: profile.position,
    age: profile.age,
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    goal: profile.goal,
    struggles: profile.struggles,
    schoolStart: profile.schoolStart,
    schoolEnd: profile.schoolEnd,
    trainingDays: profile.trainingDays,
    trainingTime: profile.trainingTime,
    goesToGym: profile.goesToGym,
    workoutDays: profile.workoutDays,
    hasCompetitions: profile.hasCompetitions,
    sleepHours: profile.sleepHours,
    nutritionRating: profile.nutritionRating,
    waterLiters: profile.waterLiters,
    motivationLevel: profile.motivationLevel,
    improveFirst: profile.improveFirst,
    schoolStress: profile.schoolStress,
    freeTimeHours: profile.freeTimeHours,
    helpAreas: profile.helpAreas,
    injuryHistory: profile.injuryHistory,
    recoveryHabits: profile.recoveryHabits,
    confidenceLevel: profile.confidenceLevel,
    consistencyLevel: profile.consistencyLevel,
    timeManagementStruggles: profile.timeManagementStruggles,
    equipmentAccess: profile.equipmentAccess,
    sleepQuality: profile.sleepQuality,
    matchFrequency: profile.matchFrequency,
    currentRoutineQuality: profile.currentRoutineQuality,
    shortTermGoal: profile.shortTermGoal,
    longTermGoal: profile.longTermGoal
  });

  await prisma.$transaction([
    prisma.aIRecommendation.create({
      data: {
        userId,
        summary: plan.summary,
        weeklySchedule: plan.weeklySchedule,
        trainingRecommendations: plan.trainingRecommendations,
        recoverySuggestions: plan.recoverySuggestions,
        nutritionGuidance: plan.nutritionGuidance,
        habitAdvice: plan.habitAdvice,
        motivationSupport: plan.motivationSupport,
        dailyFocusTasks: plan.dailyFocusTasks,
        performanceInsights: plan.performanceInsights,
        improvementAreas: plan.improvementAreas,
        promptVersion: "v1"
      }
    }),
    prisma.scheduleItem.deleteMany({
      where: {
        userId,
        source: ScheduleSource.AI
      }
    }),
    prisma.scheduleItem.createMany({
      data: plan.weeklySchedule.map((item) => ({
        userId,
        title: item.title,
        category: item.category,
        dayOfWeek: item.dayOfWeek,
        startTime: item.startTime,
        endTime: item.endTime,
        description: item.description,
        source: ScheduleSource.AI
      }))
    })
  ]);

  return plan;
}
