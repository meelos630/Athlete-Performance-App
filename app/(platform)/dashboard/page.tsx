import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Activity, CalendarDays, Droplets, MoonStar, Sparkles, Target } from "lucide-react";

import { DualLineChart, TrendAreaChart } from "@/components/charts";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Progress } from "@/components/ui";
import { getServerAuthSession } from "@/lib/auth";
import { getDashboardData } from "@/lib/data/app";
import { formatFriendlyDate } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await getServerAuthSession();
  if (!session?.user) redirect("/login");

  const data = await getDashboardData(session.user.id);
  if (!data) redirect("/onboarding");

  const motivationItems = (data.motivationBlock?.metadata?.items || []) as string[];
  const tipsItems = (data.tipsBlock?.metadata?.items || []) as string[];
  const recommendation = data.recommendation;

  return (
    <div className="space-y-6">
      <Card className="bg-hero-grid">
        <CardContent className="grid gap-6 p-6 md:grid-cols-[1.1fr_0.9fr] md:p-8">
          <div className="space-y-5">
            <Badge>Welcome back, {data.user.name.split(" ")[0]}</Badge>
            <div className="space-y-3">
              <h1 className="font-display text-4xl font-semibold text-white md:text-5xl">
                Build today around your goals, not your stress.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-300">
                {recommendation?.summary || "Complete onboarding to unlock your AI-generated schedule, focus tasks, and recovery suggestions."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Badge variant="muted">{data.profile.sport}</Badge>
              <Badge variant="muted">{data.profile.position}</Badge>
              <Badge variant="muted">Goal: {data.profile.improveFirst}</Badge>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Metric title="Consistency" value={`${data.summary.consistencyScore}%`} detail={`${data.summary.streak} day streak`} icon={<Target className="h-5 w-5" />} />
            <Metric title="Avg sleep" value={`${data.summary.avgSleep}h`} detail={`${data.summary.avgSleepQuality}/10 quality`} icon={<MoonStar className="h-5 w-5" />} />
            <Metric title="Avg energy" value={`${data.summary.avgEnergy}/10`} detail={`${data.summary.avgMotivation}/10 motivation`} icon={<Sparkles className="h-5 w-5" />} />
            <Metric title="Latest water" value={`${data.latestLog?.waterLiters || 0}L`} detail={`${data.latestLog?.trainingType || "No entry yet"}`} icon={<Droplets className="h-5 w-5" />} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Progress trends</CardTitle>
            <CardDescription>Sleep and motivation over the last 30 days.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <TrendAreaChart data={data.chartData} dataKey="sleep" color="#34d399" label="Sleep" />
            <DualLineChart data={data.chartData} leftKey="motivation" rightKey="recovery" leftLabel="Motivation" rightLabel="Recovery" />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Athlete goals</CardTitle>
              <CardDescription>Track progress against your top priorities.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.goals.map((goal) => {
                const percentage = goal.targetValue && goal.currentValue ? (goal.currentValue / goal.targetValue) * 100 : 0;
                return (
                  <div key={goal.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-white">{goal.title}</p>
                        <p className="text-sm text-slate-400">{goal.category}</p>
                      </div>
                      {goal.targetValue ? (
                        <p className="text-sm text-slate-300">
                          {goal.currentValue ?? 0}/{goal.targetValue} {goal.unit || ""}
                        </p>
                      ) : null}
                    </div>
                    <Progress value={percentage} className="mt-3" />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Today’s focus tasks</CardTitle>
              <CardDescription>Short, practical wins to keep the day controlled.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {((recommendation?.dailyFocusTasks as string[]) || []).slice(0, 4).map((item) => (
                <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Weekly schedule preview</CardTitle>
            <CardDescription>Your next key blocks from the planner.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.schedule.slice(0, 8).map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div>
                  <p className="font-medium text-white">{item.title}</p>
                  <p className="text-sm text-slate-400">{item.dayOfWeek} • {item.startTime} - {item.endTime}</p>
                  {item.description ? <p className="mt-2 text-sm text-slate-300">{item.description}</p> : null}
                </div>
                <Badge variant={item.source === "AI" ? "default" : "muted"}>{item.category}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{data.motivationBlock.title}</CardTitle>
              <CardDescription>{data.motivationBlock.body}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {motivationItems.map((item) => (
                <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>Last daily log and reminders that keep your week moving.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.latestLog ? (
                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-white">{data.latestLog.trainingType}</p>
                    <Badge variant="muted">{formatFriendlyDate(data.latestLog.date)}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-300">{data.latestLog.trainingSummary}</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <MiniMetric icon={<Activity className="h-4 w-4" />} label="Intensity" value={`${data.latestLog.intensity}/10`} />
                    <MiniMetric icon={<MoonStar className="h-4 w-4" />} label="Sleep" value={`${data.latestLog.sleepHours}h`} />
                    <MiniMetric icon={<CalendarDays className="h-4 w-4" />} label="Stress" value={`${data.latestLog.schoolStress}/10`} />
                  </div>
                </div>
              ) : null}

              {tipsItems.map((item) => (
                <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Metric({
  title,
  value,
  detail,
  icon
}: {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-slate-950/45 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-400">{title}</p>
        <div className="text-brand-100">{icon}</div>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-300">{detail}</p>
    </div>
  );
}

function MiniMetric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <div className="flex items-center gap-2 text-slate-400">
        {icon}
        <span className="text-xs uppercase tracking-[0.2em]">{label}</span>
      </div>
      <p className="mt-2 text-sm font-medium text-white">{value}</p>
    </div>
  );
}
