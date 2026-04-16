import { NextResponse } from "next/server";

import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { adminContentSchema } from "@/lib/validators";

export async function GET() {
  const session = await getServerAuthSession();

  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contentBlocks = await prisma.adminContent.findMany({
    orderBy: { key: "asc" }
  });

  return NextResponse.json({ contentBlocks });
}

export async function PUT(request: Request) {
  const session = await getServerAuthSession();

  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminContentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid content block." }, { status: 400 });
    }

    const block = await prisma.adminContent.upsert({
      where: { key: parsed.data.key },
      update: {
        type: parsed.data.type,
        title: parsed.data.title,
        body: parsed.data.body,
        imageUrl: parsed.data.imageUrl || null,
        isEnabled: parsed.data.isEnabled,
        metadata: parsed.data.metadata ?? null
      },
      create: {
        key: parsed.data.key,
        type: parsed.data.type,
        title: parsed.data.title,
        body: parsed.data.body,
        imageUrl: parsed.data.imageUrl || null,
        isEnabled: parsed.data.isEnabled,
        metadata: parsed.data.metadata ?? null
      }
    });

    return NextResponse.json({ success: true, block });
  } catch {
    return NextResponse.json({ error: "Could not save content block." }, { status: 500 });
  }
}
