import { NextResponse } from "next/server";

import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { onboardingQuestionSchema } from "@/lib/validators";

export async function GET() {
  const session = await getServerAuthSession();

  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const questions = await prisma.onboardingQuestion.findMany({
    orderBy: [{ step: "asc" }, { sortOrder: "asc" }]
  });

  return NextResponse.json({ questions });
}

export async function PUT(request: Request) {
  const session = await getServerAuthSession();

  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = onboardingQuestionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid onboarding question." }, { status: 400 });
    }

    const question = await prisma.onboardingQuestion.upsert({
      where: { slug: parsed.data.slug },
      update: {
        label: parsed.data.label,
        description: parsed.data.description || null,
        type: parsed.data.type,
        step: parsed.data.step,
        sortOrder: parsed.data.sortOrder,
        required: parsed.data.required,
        isEnabled: parsed.data.isEnabled,
        options: parsed.data.options ?? null
      },
      create: {
        slug: parsed.data.slug,
        label: parsed.data.label,
        description: parsed.data.description || null,
        type: parsed.data.type,
        step: parsed.data.step,
        sortOrder: parsed.data.sortOrder,
        required: parsed.data.required,
        isEnabled: parsed.data.isEnabled,
        options: parsed.data.options ?? null
      }
    });

    return NextResponse.json({ success: true, question });
  } catch {
    return NextResponse.json({ error: "Could not save onboarding question." }, { status: 500 });
  }
}
