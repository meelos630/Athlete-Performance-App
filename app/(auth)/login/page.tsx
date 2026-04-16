import Link from "next/link";

import { LoginForm } from "@/components/auth-forms";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";

export default function LoginPage() {
  return (
    <Card className="mx-auto max-w-xl">
      <CardHeader>
        <Badge>Welcome back</Badge>
        <CardTitle>Log into your athlete workspace</CardTitle>
        <CardDescription>Access your dashboard, planner, tracking history, and AI recommendations.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <LoginForm />
        <p className="text-sm text-slate-400">
          Need an account?{" "}
          <Link href="/register" className="text-brand-200 hover:text-white">
            Create one here
          </Link>
          .
        </p>
      </CardContent>
    </Card>
  );
}
