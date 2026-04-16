import { NextResponse } from "next/server";

import { getServerAuthSession } from "@/lib/auth";
import { refreshProgressSummary } from "@/lib/data/app";
import { prisma } from "@/lib/db";
import { trackingSchema } from "@/lib/validators";

export async function GET() {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const logs = await prisma.dailyTrackingLog.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" }
  });

  return NextResponse.json({ logs });
}

export async function POST(request: Request) {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = trackingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid tracking data." }, { status: 400 });
    }

    const payload = parsed.data;
    const date = new Date(`${payload.date}T12:00:00.000Z`);

    const log = await prisma.dailyTrackingLog.upsert({
      where: {
        userId_date: {
          userId: session.user.id,
          date
        }
      },
      update: {
        ...payload,
        date,
        notes: payload.notes || null,
        discomfortNotes: payload.discomfortNotes || null,
        gamePerformance: payload.gamePerformance || null
      },
      create: {
        userId: session.user.id,
        ...payload,
        date,
        notes: payload.notes || null,
        discomfortNotes: payload.discomfortNotes || null,
        gamePerformance: payload.gamePerformance || null
      }
    });

    await refreshProgressSummary(session.user.id, date);

    return NextResponse.json({ success: true, log });
  } catch {
    return NextResponse.json({ error: "Could not save tracking entry." }, { status: 500 });
  }
}
