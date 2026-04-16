import { redirect } from "next/navigation";

import { DualLineChart, TrendAreaChart } from "@/components/charts";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { getServerAuthSession } from "@/lib/auth";
import { getAnalyticsData } from "@/lib/data/app";
import { formatFriendlyDate } from "@/lib/utils";

export default async function AnalyticsPage() {
  const session = await getServerAuthSession();
  if (!session?.user) redirect("/login");

  const data = await getAnalyticsData(session.user.id);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <Badge>Consistency analytics</Badge>
            <CardTitle>Training consistency score</CardTitle>
            <CardDescription>A blended view of motivation, energy, and school stress over time.</CardDescription>
          </CardHeader>
          <CardContent>
            <TrendAreaChart data={data.trainingConsistency} dataKey="consistency" color="#34d399" label="Consistency" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recovery vs sleep</CardTitle>
            <CardDescription>Compare sleep totals with your daily recovery score.</CardDescription>
          </CardHeader>
          <CardContent>
            <DualLineChart data={data.trainingConsistency} leftKey="sleep" rightKey="recovery" leftLabel="Sleep" rightLabel="Recovery" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Weekly summaries</CardTitle>
            <CardDescription>High-level snapshots generated from your daily tracking logs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.summaries.map((summary) => (
              <div key={summary.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-white">Week of {formatFriendlyDate(summary.weekStart)}</p>
                  <Badge>{summary.consistencyScore}%</Badge>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <p className="text-sm text-slate-300">Sleep: {summary.avgSleep}h</p>
                  <p className="text-sm text-slate-300">Mood: {summary.avgMood}/10</p>
                  <p className="text-sm text-slate-300">Motivation: {summary.avgMotivation}/10</p>
                  <p className="text-sm text-slate-300">Recovery: {summary.avgRecovery}/10</p>
                </div>
                {summary.notes ? <p className="mt-3 text-sm text-slate-400">{summary.notes}</p> : null}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI performance insights</CardTitle>
            <CardDescription>Plan-level observations and focus areas from your most recent recommendation set.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {((data.recommendation?.performanceInsights as string[]) || []).map((insight) => (
              <div key={insight} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-sm text-slate-200">
                {insight}
              </div>
            ))}
            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <p className="font-medium text-white">Improvement areas</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {((data.recommendation?.improvementAreas as string[]) || []).map((area) => (
                  <Badge key={area} variant="muted">{area}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
