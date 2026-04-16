import { redirect } from "next/navigation";

import { TrendAreaChart } from "@/components/charts";
import { TrackingForm } from "@/components/feature-forms";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { getServerAuthSession } from "@/lib/auth";
import { getTrackingPageData } from "@/lib/data/app";
import { formatFriendlyDate } from "@/lib/utils";

export default async function TrackingPage() {
  const session = await getServerAuthSession();
  if (!session?.user) redirect("/login");

  const data = await getTrackingPageData(session.user.id);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard title="Weekly entries" value={String(data.summary.weeklyEntries)} detail="Check-in consistency this week" />
        <SummaryCard title="Monthly entries" value={String(data.summary.monthlyEntries)} detail="Logged days in the last 30 days" />
        <SummaryCard title="Training minutes" value={String(data.summary.totalTrainingMinutes)} detail="Minutes tracked this month" />
        <SummaryCard title="Avg intensity" value={`${data.summary.averageIntensity}/10`} detail="How hard your sessions feel overall" />
      </div>

      <TrackingForm
        entries={data.logs.map((log) => ({
          ...log,
          date: log.date.toISOString()
        })) as any}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>Sleep trend</CardTitle>
            <CardDescription>Watch recovery drift before it hurts performance.</CardDescription>
          </CardHeader>
          <CardContent>
            <TrendAreaChart
              data={data.logs
                .slice()
                .reverse()
                .map((log) => ({ date: log.date.toISOString().slice(5, 10), sleep: log.sleepHours }))}
              dataKey="sleep"
              color="#34d399"
              label="Sleep"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent history</CardTitle>
            <CardDescription>Timeline of your latest logged days.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.logs.slice(0, 12).map((log) => (
              <div key={log.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-white">{formatFriendlyDate(log.date)}</p>
                  <Badge variant="muted">{log.trainingType}</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-300">{log.trainingSummary}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                  <span>{log.durationMinutes} min</span>
                  <span>•</span>
                  <span>{log.sleepHours}h sleep</span>
                  <span>•</span>
                  <span>{log.waterLiters}L water</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <Card>
      <CardContent className="space-y-2 p-5">
        <p className="text-sm text-slate-400">{title}</p>
        <p className="font-display text-4xl font-semibold text-white">{value}</p>
        <p className="text-sm text-slate-300">{detail}</p>
      </CardContent>
    </Card>
  );
}
