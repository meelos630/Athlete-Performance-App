import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { PlatformShell } from "@/components/app-shell";
import { getServerAuthSession } from "@/lib/auth";

export default async function PlatformLayout({ children }: { children: ReactNode }) {
  const session = await getServerAuthSession();

  if (!session?.user) {
    redirect("/login");
  }

  return <PlatformShell name={session.user.name || "Athlete"} role={session.user.role}>{children}</PlatformShell>;
}
