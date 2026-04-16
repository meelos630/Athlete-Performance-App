import { endOfWeek, formatISO, startOfWeek, subDays } from "date-fns";
import { unstable_noStore as noStore } from "next/cache";
import { Role } from "@prisma/client";

import { defaultContentBlocks, onboardingBlueprints } from "@/lib/defaults";
import { prisma } from "@/lib/db";

const dayOrder = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 7
} as const;

function calculateStreak(dates: string[]) {
  const set = new Set(dates);
  let streak = 0;
  let cursor = new Date();

  while (set.has(formatISO(cursor, { representation: "date" }))) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }

  return streak;
}

export async function getPublicContent() {
  noStore();

  try {
    const content = await prisma.adminContent.findMany({
      orderBy: { key: "asc" }
    });

    return content.length ? content : defaultContentBlocks;
  } catch {
    return defaultContentBlocks;
  }
}

export async function getOnboardingQuestions() {
  noStore();

  try {
    const questions = await prisma.onboardingQuestion.findMany({
      where: { isEnabled: true },
      orderBy: [{ step: "asc" }, { sortOrder: "asc" }]
    });

    return questions.length ? questions : onboardingBlueprints;
  } catch {
    return onboardingBlueprints;
  }
}

export async function getDashboardData(userId: string) {
  noStore();

  const [user, recommendation, schedule, trackingLogs, goals, content] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      include: { athleteProfile: true }
    }),
    prisma.aIRecommendation.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" }
    }),
    prisma.scheduleItem.findMany({
      where: { userId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }]
    }),
    prisma.dailyTrackingLog.findMany({
      where: {
        userId,
        date: {
          gte: subDays(new Date(), 30)
        }
      },
      orderBy: { date: "asc" }
    }),
    prisma.goal.findMany({
      where: { userId },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }]
    }),
    prisma.adminContent.findMany({
      where: { key: { in: ["dashboard.motivation", "dashboard.tips"] } }
    })
  ]);

  if (!user || !user.athleteProfile) return null;
  const orderedSchedule = schedule.slice().sort((a, b) => {
    const dayComparison = (dayOrder[a.dayOfWeek as keyof typeof dayOrder] || 99) - (dayOrder[b.dayOfWeek as keyof typeof dayOrder] || 99);
    return dayComparison || a.startTime.localeCompare(b.startTime);
  });

  const recentDates = trackingLogs.map((log) => formatISO(log.date, { representation: "date" }));
  const consistencyScore = Math.round((trackingLogs.length / 30) * 100);
  const streak = calculateStreak(recentDates);
  const motivationBlock =
    content.find((item) => item.key === "dashboard.motivation") || defaultContentBlocks[4];
  const tipsBlock = content.find((item) => item.key === "dashboard.tips") || defaultContentBlocks[5];
  const average = (field: "sleepHours" | "mood" | "motivationLevel" | "energyLevel" | "sleepQuality") =>
    trackingLogs.length
      ? Number(
          (
            trackingLogs.reduce((sum, log) => sum + Number(log[field] || 0), 0) / trackingLogs.length
          ).toFixed(1)
        )
      : 0;

  return {
    user: {
      id: user.id,
      name: user.name,
      role: user.role,
      email: user.email
    },
    profile: user.athleteProfile,
    recommendation,
    schedule: orderedSchedule,
    goals,
    latestLog: trackingLogs.at(-1) || null,
    chartData: trackingLogs.map((log) => ({
      date: formatISO(log.date, { representation: "date" }),
      sleep: log.sleepHours,
      mood: log.mood,
      motivation: log.motivationLevel,
      energy: log.energyLevel,
      recovery: Math.round((log.sleepQuality + (11 - log.sorenessLevel)) / 2)
    })),
    summary: {
      consistencyScore,
      streak,
      avgSleep: average("sleepHours"),
      avgMood: average("mood"),
      avgMotivation: average("motivationLevel"),
      avgEnergy: average("energyLevel"),
      avgSleepQuality: average("sleepQuality")
    },
    motivationBlock,
    tipsBlock
  };
}

export async function getTrackingPageData(userId: string) {
  noStore();

  const logs = await prisma.dailyTrackingLog.findMany({
    where: { userId },
    orderBy: { date: "desc" }
  });

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const monthStart = subDays(new Date(), 30);
  const weeklyLogs = logs.filter((log) => log.date >= weekStart);
  const monthlyLogs = logs.filter((log) => log.date >= monthStart);

  return {
    logs,
    summary: {
      weeklyEntries: weeklyLogs.length,
      monthlyEntries: monthlyLogs.length,
      totalTrainingMinutes: monthlyLogs.reduce((sum, log) => sum + log.durationMinutes, 0),
      averageIntensity: monthlyLogs.length
        ? Number(
            (
              monthlyLogs.reduce((sum, log) => sum + log.intensity, 0) / monthlyLogs.length
            ).toFixed(1)
          )
        : 0
    }
  };
}

export async function getPlannerData(userId: string) {
  noStore();

  const [schedule, recommendation] = await Promise.all([
    prisma.scheduleItem.findMany({
      where: { userId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }]
    }),
    prisma.aIRecommendation.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return {
    schedule: schedule.slice().sort((a, b) => {
      const dayComparison = (dayOrder[a.dayOfWeek as keyof typeof dayOrder] || 99) - (dayOrder[b.dayOfWeek as keyof typeof dayOrder] || 99);
      return dayComparison || a.startTime.localeCompare(b.startTime);
    }),
    recommendation
  };
}

export async function getAnalyticsData(userId: string) {
  noStore();

  const [logs, summaries, recommendation] = await Promise.all([
    prisma.dailyTrackingLog.findMany({
      where: { userId },
      orderBy: { date: "asc" }
    }),
    prisma.progressSummary.findMany({
      where: { userId },
      orderBy: { weekStart: "desc" },
      take: 8
    }),
    prisma.aIRecommendation.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return {
    logs,
    summaries,
    recommendation,
    trainingConsistency: logs.map((log) => ({
      date: formatISO(log.date, { representation: "date" }),
      consistency: Math.round((log.motivationLevel + log.energyLevel + (11 - log.schoolStress)) / 3),
      sleep: log.sleepHours,
      recovery: Math.round((log.sleepQuality + (11 - log.sorenessLevel)) / 2)
    }))
  };
}

export async function getAdminData() {
  noStore();

  const [users, contentBlocks, questions, analytics] = await Promise.all([
    prisma.user.findMany({
      include: {
        athleteProfile: true,
        trackingLogs: {
          take: 5,
          orderBy: { date: "desc" }
        },
        goals: true
      },
      orderBy: { createdAt: "desc" }
    }),
    prisma.adminContent.findMany({ orderBy: { key: "asc" } }),
    prisma.onboardingQuestion.findMany({
      orderBy: [{ step: "asc" }, { sortOrder: "asc" }]
    }),
    Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: Role.ATHLETE } }),
      prisma.user.count({ where: { role: Role.ADMIN } }),
      prisma.dailyTrackingLog.count(),
      prisma.aIRecommendation.count(),
      prisma.scheduleItem.count(),
      prisma.user.count({
        where: {
          athleteProfile: {
            is: {
              onboardingCompleted: true
            }
          }
        }
      })
    ])
  ]);

  return {
    users,
    contentBlocks,
    questions,
    overview: {
      totalUsers: analytics[0],
      athletes: analytics[1],
      admins: analytics[2],
      trackingLogs: analytics[3],
      aiPlans: analytics[4],
      scheduleItems: analytics[5],
      completedOnboarding: analytics[6]
    }
  };
}

export async function refreshProgressSummary(userId: string, targetDate: Date) {
  const weekStart = startOfWeek(targetDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(targetDate, { weekStartsOn: 1 });
  const logs = await prisma.dailyTrackingLog.findMany({
    where: {
      userId,
      date: {
        gte: weekStart,
        lte: weekEnd
      }
    }
  });

  if (!logs.length) return null;

  return prisma.progressSummary.upsert({
    where: {
      userId_weekStart: {
        userId,
        weekStart
      }
    },
    update: {
      consistencyScore: Math.round((logs.length / 7) * 100),
      avgSleep: Number((logs.reduce((sum, log) => sum + log.sleepHours, 0) / logs.length).toFixed(1)),
      avgMood: Number((logs.reduce((sum, log) => sum + log.mood, 0) / logs.length).toFixed(1)),
      avgMotivation: Number(
        (logs.reduce((sum, log) => sum + log.motivationLevel, 0) / logs.length).toFixed(1)
      ),
      avgRecovery: Number(
        (
          logs.reduce((sum, log) => sum + (log.sleepQuality + (11 - log.sorenessLevel)) / 2, 0) /
          logs.length
        ).toFixed(1)
      ),
      notes: "Weekly summary generated from daily tracking trends."
    },
    create: {
      userId,
      weekStart,
      consistencyScore: Math.round((logs.length / 7) * 100),
      avgSleep: Number((logs.reduce((sum, log) => sum + log.sleepHours, 0) / logs.length).toFixed(1)),
      avgMood: Number((logs.reduce((sum, log) => sum + log.mood, 0) / logs.length).toFixed(1)),
      avgMotivation: Number(
        (logs.reduce((sum, log) => sum + log.motivationLevel, 0) / logs.length).toFixed(1)
      ),
      avgRecovery: Number(
        (
          logs.reduce((sum, log) => sum + (log.sleepQuality + (11 - log.sorenessLevel)) / 2, 0) /
          logs.length
        ).toFixed(1)
      ),
      notes: "Weekly summary generated from daily tracking trends."
    }
  });
}
