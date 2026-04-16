import { NextResponse } from "next/server";

import { getServerAuthSession } from "@/lib/auth";
import { refreshAthletePlan } from "@/lib/ai";
import { prisma } from "@/lib/db";
import { isRateLimited, requestIdentifier } from "@/lib/rate-limit";
import { onboardingSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    if (isRateLimited({ identifier: requestIdentifier(request), bucket: "onboarding", limit: 10, windowMs: 60_000 })) {
      return NextResponse.json({ error: "Too many onboarding submissions. Please wait a moment." }, { status: 429 });
    }

    const body = await request.json();
    const parsed = onboardingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid onboarding data." }, { status: 400 });
    }

    const payload = parsed.data;

    await prisma.athleteProfile.upsert({
      where: { userId: session.user.id },
      update: {
        ...payload,
        trainingTime: payload.trainingTime || null,
        injuryHistory: payload.injuryHistory || null,
        onboardingCompleted: true
      },
      create: {
        userId: session.user.id,
        ...payload,
        trainingTime: payload.trainingTime || null,
        injuryHistory: payload.injuryHistory || null,
        onboardingCompleted: true
      }
    });

    const goalCount = await prisma.goal.count({
      where: { userId: session.user.id }
    });

    if (!goalCount) {
      await prisma.goal.createMany({
        data: [
          {
            userId: session.user.id,
            title: payload.goal,
            category: "Performance",
            targetValue: 1,
            currentValue: 0.25,
            unit: "milestone",
            isPrimary: true
          },
          {
            userId: session.user.id,
            title: "Sleep consistency",
            category: "Recovery",
            targetValue: Math.max(payload.sleepHours, 8),
            currentValue: payload.sleepHours,
            unit: "hours"
          },
          {
            userId: session.user.id,
            title: "Hydration target",
            category: "Recovery",
            targetValue: Math.max(payload.waterLiters, 3),
            currentValue: payload.waterLiters,
            unit: "liters"
          }
        ]
      });
    }

    const plan = await refreshAthletePlan(session.user.id);

    return NextResponse.json({ success: true, summary: plan.summary });
  } catch {
    return NextResponse.json({ error: "Unable to save onboarding right now." }, { status: 500 });
  }
}
