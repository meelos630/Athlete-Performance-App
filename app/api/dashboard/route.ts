import { NextResponse } from "next/server";

import { getServerAuthSession } from "@/lib/auth";
import { getDashboardData } from "@/lib/data/app";

export async function GET() {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getDashboardData(session.user.id);
  return NextResponse.json({ data });
}
