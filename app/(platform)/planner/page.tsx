import { redirect } from "next/navigation";

import { ScheduleEditor } from "@/components/feature-forms";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { getServerAuthSession } from "@/lib/auth";
import { getPlannerData } from "@/lib/data/app";

export default async function PlannerPage() {
  const session = await getServerAuthSession();
  if (!session?.user) redirect("/login");

  const data = await getPlannerData(session.user.id);

  return (
    <div className="space-y-6">
      <Card className="bg-hero-grid">
        <CardHeader>
          <Badge>Weekly planner</Badge>
          <CardTitle className="text-3xl">Build a schedule that survives school, training, and real life</CardTitle>
          <CardDescription>
            Start with AI suggestions, then layer in manual blocks for study, meals, travel, gym, or recovery.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScheduleEditor schedule={data.schedule as any} recommendationSummary={data.recommendation?.summary} />
        </CardContent>
      </Card>
    </div>
  );
}
