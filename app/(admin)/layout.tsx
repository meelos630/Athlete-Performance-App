import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { PlatformShell } from "@/components/app-shell";
import { getServerAuthSession } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerAuthSession();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return <PlatformShell name={session.user.name || "Admin"} role={session.user.role}>{children}</PlatformShell>;
}
