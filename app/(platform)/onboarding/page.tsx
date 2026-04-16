import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/feature-forms";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { getServerAuthSession } from "@/lib/auth";
import { getOnboardingQuestions } from "@/lib/data/app";
import { prisma } from "@/lib/db";

export default async function OnboardingPage() {
  const session = await getServerAuthSession();

  if (!session?.user) {
    redirect("/login");
  }

  const [questions, user] = await Promise.all([
    getOnboardingQuestions(),
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: { athleteProfile: true }
    })
  ]);

  return (
    <div className="space-y-6">
      <Card className="bg-hero-grid">
        <CardHeader>
          <Badge>{user?.athleteProfile?.onboardingCompleted ? "Edit onboarding" : "Step 1 after sign-up"}</Badge>
          <CardTitle className="text-3xl">Create the profile behind your performance system</CardTitle>
          <CardDescription>
            Answer once, then refine anytime. We use this to shape your dashboard cards, schedule suggestions, and AI guidance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OnboardingForm questions={questions as any} initialValues={user?.athleteProfile as any} />
        </CardContent>
      </Card>
    </div>
  );
}
