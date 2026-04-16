import { AdminPanel } from "@/components/admin-panel";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { getAdminData } from "@/lib/data/app";

export default async function AdminPage() {
  const data = await getAdminData();
  const users = data.users.map((user) => ({
    ...user,
    trackingLogs: user.trackingLogs.map((log) => ({
      ...log,
      date: log.date.toISOString()
    }))
  }));

  return (
    <div className="space-y-6">
      <Card className="bg-hero-grid">
        <CardHeader>
          <Badge>Admin control center</Badge>
          <CardTitle className="text-3xl">Manage the product without touching core code</CardTitle>
          <CardDescription>
            Review athletes, tune onboarding wording, update dashboard copy, adjust motivational content, and control AI prompt templates.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AdminPanel users={users as any} contentBlocks={data.contentBlocks as any} questions={data.questions as any} overview={data.overview} />
        </CardContent>
      </Card>
    </div>
  );
}
