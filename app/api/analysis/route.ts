import { NextResponse } from "next/server";

import { getServerAuthSession } from "@/lib/auth";
import { refreshAthletePlan } from "@/lib/ai";
import { isRateLimited, requestIdentifier } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    if (isRateLimited({ identifier: `${session.user.id}:${requestIdentifier(request)}`, bucket: "analysis", limit: 6, windowMs: 60_000 })) {
      return NextResponse.json({ error: "Too many regeneration attempts. Please wait a minute." }, { status: 429 });
    }

    const plan = await refreshAthletePlan(session.user.id);
    return NextResponse.json({ success: true, plan });
  } catch {
    return NextResponse.json({ error: "Could not regenerate recommendations." }, { status: 500 });
  }
}
