import { hash } from "bcryptjs";
import { subDays } from "date-fns";
import { Role, ScheduleSource } from "@prisma/client";

import { refreshAthletePlan } from "../lib/ai";
import { defaultContentBlocks, onboardingBlueprints, seededUsers } from "../lib/defaults";
import { prisma } from "../lib/db";

async function main() {
  for (const content of defaultContentBlocks) {
    await prisma.adminContent.upsert({
      where: { key: content.key },
      update: {
        type: content.type,
        title: content.title,
        body: content.body,
        imageUrl: content.imageUrl,
        isEnabled: content.isEnabled,
        metadata: content.metadata
      },
      create: {
        key: content.key,
        type: content.type,
        title: content.title,
        body: content.body,
        imageUrl: content.imageUrl,
        isEnabled: content.isEnabled,
        metadata: content.metadata
      }
    });
  }

  for (const question of onboardingBlueprints) {
    await prisma.onboardingQuestion.upsert({
      where: { slug: question.slug },
      update: {
        label: question.label,
        description: question.description ?? "",
        type: question.type,
        step: question.step,
        sortOrder: question.sortOrder,
        required: question.required,
        isEnabled: true,
        options: question.options || null
      },
      create: {
        slug: question.slug,
        label: question.label,
        description: question.description ?? "",
        type: question.type,
        step: question.step,
        sortOrder: question.sortOrder,
        required: question.required,
        isEnabled: true,
        options: question.options || null
      }
    });
  }

  for (const seedUser of seededUsers) {
    const passwordHash = await hash(seedUser.password, 12);

    await prisma.user.upsert({
      where: { email: seedUser.email },
      update: {
        name: seedUser.name,
        phone: seedUser.phone,
        passwordHash,
        role: seedUser.role
      },
      create: {
        name: seedUser.name,
        email: seedUser.email,
        phone: seedUser.phone,
        passwordHash,
        role: seedUser.role
      }
    });
  }

  const demoAthlete = await prisma.user.findUnique({
    where: { email: "athlete@athleteapp.dev" }
  });

  if (!demoAthlete) {
    throw new Error("Demo athlete could not be created.");
  }

  await prisma.athleteProfile.upsert({
    where: { userId: demoAthlete.id },
    update: {
      sport: "Football",
      position: "Central midfielder",
      age: 17,
      heightCm: 178,
      weightKg: 70,
      goal: "Improve consistency and become physically sharper for matches.",
      struggles: ["Consistency", "Recovery", "School stress"],
      schoolStart: "08:00",
      schoolEnd: "15:00",
      trainingDays: ["Monday", "Tuesday", "Thursday", "Friday"],
      trainingTime: "17:30",
      goesToGym: true,
      workoutDays: ["Wednesday", "Saturday"],
      hasCompetitions: true,
      sleepHours: 7.2,
      nutritionRating: 6,
      waterLiters: 2.4,
      motivationLevel: 7,
      improveFirst: "Discipline after school",
      schoolStress: 7,
      freeTimeHours: 2.5,
      helpAreas: ["Weekly planning", "Recovery habits", "Confidence"],
      injuryHistory: "Occasional tight hamstrings after heavy weeks.",
      recoveryHabits: ["Stretching", "Walking"],
      confidenceLevel: 6,
      consistencyLevel: 5,
      timeManagementStruggles: ["Phone/social media", "Homework overload"],
      equipmentAccess: "Full gym",
      sleepQuality: 6,
      matchFrequency: "Weekly",
      currentRoutineQuality: 6,
      shortTermGoal: "Build a stronger weekday routine and improve game energy.",
      longTermGoal: "Become a reliable starter and play at a higher level.",
      onboardingCompleted: true
    },
    create: {
      userId: demoAthlete.id,
      sport: "Football",
      position: "Central midfielder",
      age: 17,
      heightCm: 178,
      weightKg: 70,
      goal: "Improve consistency and become physically sharper for matches.",
      struggles: ["Consistency", "Recovery", "School stress"],
      schoolStart: "08:00",
      schoolEnd: "15:00",
      trainingDays: ["Monday", "Tuesday", "Thursday", "Friday"],
      trainingTime: "17:30",
      goesToGym: true,
      workoutDays: ["Wednesday", "Saturday"],
      hasCompetitions: true,
      sleepHours: 7.2,
      nutritionRating: 6,
      waterLiters: 2.4,
      motivationLevel: 7,
      improveFirst: "Discipline after school",
      schoolStress: 7,
      freeTimeHours: 2.5,
      helpAreas: ["Weekly planning", "Recovery habits", "Confidence"],
      injuryHistory: "Occasional tight hamstrings after heavy weeks.",
      recoveryHabits: ["Stretching", "Walking"],
      confidenceLevel: 6,
      consistencyLevel: 5,
      timeManagementStruggles: ["Phone/social media", "Homework overload"],
      equipmentAccess: "Full gym",
      sleepQuality: 6,
      matchFrequency: "Weekly",
      currentRoutineQuality: 6,
      shortTermGoal: "Build a stronger weekday routine and improve game energy.",
      longTermGoal: "Become a reliable starter and play at a higher level.",
      onboardingCompleted: true
    }
  });

  await prisma.goal.deleteMany({
    where: { userId: demoAthlete.id }
  });

  await prisma.goal.createMany({
    data: [
      {
        userId: demoAthlete.id,
        title: "Weekly training consistency",
        category: "Consistency",
        targetValue: 5,
        currentValue: 4,
        unit: "sessions",
        isPrimary: true
      },
      {
        userId: demoAthlete.id,
        title: "Hydration target",
        category: "Recovery",
        targetValue: 3,
        currentValue: 2.4,
        unit: "liters"
      },
      {
        userId: demoAthlete.id,
        title: "Average sleep",
        category: "Recovery",
        targetValue: 8,
        currentValue: 7.2,
        unit: "hours"
      }
    ]
  });

  await prisma.dailyTrackingLog.deleteMany({
    where: { userId: demoAthlete.id }
  });

  const logSeed = Array.from({ length: 12 }).map((_, index) => ({
    userId: demoAthlete.id,
    date: subDays(new Date(), 11 - index),
    trainingSummary: index % 3 === 0 ? "Team training and finishing work." : "Recovery, mobility, and study balance.",
    trainingType: index % 2 === 0 ? "Team session" : "Recovery day",
    durationMinutes: index % 2 === 0 ? 95 : 35,
    intensity: index % 2 === 0 ? 8 : 4,
    mood: 6 + (index % 4),
    energyLevel: 5 + (index % 4),
    motivationLevel: 6 + (index % 3),
    sleepHours: 6.8 + (index % 3) * 0.4,
    sleepQuality: 5 + (index % 4),
    waterLiters: 2 + (index % 3) * 0.4,
    mealsSummary: "Breakfast, school lunch, pre-training snack, recovery dinner.",
    recoveryWork: index % 2 === 0 ? "Stretching and walk" : "Mobility flow",
    notes: "Balancing school workload with training.",
    sorenessLevel: 3 + (index % 4),
    discomfortNotes: index % 5 === 0 ? "Light hamstring tightness" : "",
    schoolStress: 4 + (index % 5),
    gamePerformance: index % 4 === 0 ? "Solid work rate and better second-half energy." : ""
  }));

  for (const log of logSeed) {
    await prisma.dailyTrackingLog.create({ data: log });
  }

  await prisma.scheduleItem.deleteMany({
    where: { userId: demoAthlete.id, source: ScheduleSource.MANUAL }
  });

  await prisma.scheduleItem.createMany({
    data: [
      {
        userId: demoAthlete.id,
        title: "Homework focus block",
        category: "School",
        dayOfWeek: "Monday",
        startTime: "15:30",
        endTime: "16:30",
        description: "Finish the most demanding school task before training.",
        source: ScheduleSource.MANUAL
      },
      {
        userId: demoAthlete.id,
        title: "Meal prep and reset",
        category: "Nutrition",
        dayOfWeek: "Sunday",
        startTime: "17:30",
        endTime: "18:30",
        description: "Prep simple school snacks and organize the week.",
        source: ScheduleSource.MANUAL
      }
    ]
  });

  await refreshAthletePlan(demoAthlete.id);

  const weekStart = subDays(new Date(), 7);
  await prisma.progressSummary.upsert({
    where: {
      userId_weekStart: {
        userId: demoAthlete.id,
        weekStart
      }
    },
    update: {
      consistencyScore: 71,
      avgSleep: 7.3,
      avgMood: 7.1,
      avgMotivation: 7.4,
      avgRecovery: 6.8,
      notes: "Demo weekly summary."
    },
    create: {
      userId: demoAthlete.id,
      weekStart,
      consistencyScore: 71,
      avgSleep: 7.3,
      avgMood: 7.1,
      avgMotivation: 7.4,
      avgRecovery: 6.8,
      notes: "Demo weekly summary."
    }
  });

  console.log("Seeded Athlete Performance App demo data.");
  console.log("Admin:", seededUsers.find((user) => user.role === Role.ADMIN)?.email, "/ Admin1234!");
  console.log("Athlete:", seededUsers.find((user) => user.role === Role.ATHLETE)?.email, "/ Athlete1234!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
