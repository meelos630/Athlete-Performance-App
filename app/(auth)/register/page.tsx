import Link from "next/link";

import { RegisterForm } from "@/components/auth-forms";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";

export default function RegisterPage() {
  return (
    <Card className="mx-auto max-w-xl">
      <CardHeader>
        <Badge>Start strong</Badge>
        <CardTitle>Create your athlete account</CardTitle>
        <CardDescription>Set up secure login first, then build your personalized onboarding and performance plan.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <RegisterForm />
        <p className="text-sm text-slate-400">
          Already registered?{" "}
          <Link href="/login" className="text-brand-200 hover:text-white">
            Log in
          </Link>
          .
        </p>
      </CardContent>
    </Card>
  );
}
