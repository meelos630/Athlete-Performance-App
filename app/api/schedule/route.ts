import { ScheduleSource } from "@prisma/client";
import { NextResponse } from "next/server";

import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { scheduleItemSchema } from "@/lib/validators";

const dayOrder = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 7
} as const;

export async function GET() {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const schedule = await prisma.scheduleItem.findMany({
    where: { userId: session.user.id },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }]
  });

  return NextResponse.json({
    schedule: schedule.slice().sort((a, b) => {
      const dayComparison = (dayOrder[a.dayOfWeek as keyof typeof dayOrder] || 99) - (dayOrder[b.dayOfWeek as keyof typeof dayOrder] || 99);
      return dayComparison || a.startTime.localeCompare(b.startTime);
    })
  });
}

export async function POST(request: Request) {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = scheduleItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid schedule item." }, { status: 400 });
    }

    const item = parsed.data.id
      ? await (async () => {
          const existing = await prisma.scheduleItem.findFirst({
            where: {
              id: parsed.data.id,
              userId: session.user.id,
              source: ScheduleSource.MANUAL
            }
          });

          if (!existing) {
            throw new Error("Schedule item not found.");
          }

          return prisma.scheduleItem.update({
            where: { id: existing.id },
            data: {
              title: parsed.data.title,
              category: parsed.data.category,
              dayOfWeek: parsed.data.dayOfWeek,
              startTime: parsed.data.startTime,
              endTime: parsed.data.endTime,
              description: parsed.data.description || null,
              source: ScheduleSource.MANUAL
            }
          });
        })()
      : await prisma.scheduleItem.create({
          data: {
            userId: session.user.id,
            title: parsed.data.title,
            category: parsed.data.category,
            dayOfWeek: parsed.data.dayOfWeek,
            startTime: parsed.data.startTime,
            endTime: parsed.data.endTime,
            description: parsed.data.description || null,
            source: ScheduleSource.MANUAL
          }
        });

    return NextResponse.json({ success: true, item });
  } catch {
    return NextResponse.json({ error: "Could not save schedule item." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Schedule item id is required." }, { status: 400 });
  }

  await prisma.scheduleItem.deleteMany({
    where: {
      id,
      userId: session.user.id,
      source: ScheduleSource.MANUAL
    }
  });

  return NextResponse.json({ success: true });
}
