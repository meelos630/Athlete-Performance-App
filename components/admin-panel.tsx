"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Search } from "lucide-react";

import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, Textarea } from "@/components/ui";
import { formatFriendlyDate } from "@/lib/utils";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "ATHLETE" | "ADMIN";
  athleteProfile: {
    sport: string;
    position: string;
    onboardingCompleted: boolean;
  } | null;
  trackingLogs: Array<{ id: string; date: string; trainingType: string; durationMinutes: number }>;
  goals: Array<{ id: string; title: string; currentValue: number | null; targetValue: number | null; unit: string | null }>;
};

type ContentBlock = {
  key: string;
  type: string;
  title: string;
  body: string;
  imageUrl: string | null;
  isEnabled: boolean;
  metadata: any;
};

type Question = {
  slug: string;
  label: string;
  description: string | null;
  type: string;
  step: number;
  sortOrder: number;
  required: boolean;
  isEnabled: boolean;
  options: string[] | null;
};

export function AdminPanel({
  users,
  contentBlocks,
  questions,
  overview
}: {
  users: AdminUser[];
  contentBlocks: ContentBlock[];
  questions: Question[];
  overview: {
    totalUsers: number;
    athletes: number;
    admins: number;
    trackingLogs: number;
    aiPlans: number;
    scheduleItems: number;
    completedOnboarding: number;
  };
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedContent, setSelectedContent] = useState<ContentBlock | null>(contentBlocks[0] || null);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(questions[0] || null);
  const [contentForm, setContentForm] = useState(() => ({
    key: selectedContent?.key || "",
    type: selectedContent?.type || "",
    title: selectedContent?.title || "",
    body: selectedContent?.body || "",
    imageUrl: selectedContent?.imageUrl || "",
    isEnabled: selectedContent?.isEnabled ?? true,
    metadata: JSON.stringify(selectedContent?.metadata ?? null, null, 2)
  }));
  const [questionForm, setQuestionForm] = useState(() => ({
    slug: selectedQuestion?.slug || "",
    label: selectedQuestion?.label || "",
    description: selectedQuestion?.description || "",
    type: selectedQuestion?.type || "",
    step: String(selectedQuestion?.step || 1),
    sortOrder: String(selectedQuestion?.sortOrder || 1),
    required: selectedQuestion?.required ?? true,
    isEnabled: selectedQuestion?.isEnabled ?? true,
    options: JSON.stringify(selectedQuestion?.options ?? null, null, 2)
  }));
  const [status, setStatus] = useState("");
  const [isPending, startTransition] = useTransition();

  const filteredUsers = useMemo(() => {
    const normalized = query.toLowerCase();
    return users.filter((user) =>
      [user.name, user.email, user.athleteProfile?.sport || "", user.athleteProfile?.position || ""]
        .join(" ")
        .toLowerCase()
        .includes(normalized)
    );
  }, [query, users]);

  const selectContent = (item: ContentBlock) => {
    setSelectedContent(item);
    setContentForm({
      key: item.key,
      type: item.type,
      title: item.title,
      body: item.body,
      imageUrl: item.imageUrl || "",
      isEnabled: item.isEnabled,
      metadata: JSON.stringify(item.metadata ?? null, null, 2)
    });
  };

  const selectQuestion = (question: Question) => {
    setSelectedQuestion(question);
    setQuestionForm({
      slug: question.slug,
      label: question.label,
      description: question.description || "",
      type: question.type,
      step: String(question.step),
      sortOrder: String(question.sortOrder),
      required: question.required,
      isEnabled: question.isEnabled,
      options: JSON.stringify(question.options ?? null, null, 2)
    });
  };

  const saveContent = () => {
    startTransition(async () => {
      try {
        setStatus("");
        const response = await fetch("/api/admin/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...contentForm,
            metadata: contentForm.metadata ? JSON.parse(contentForm.metadata) : null
          })
        });

        setStatus(response.ok ? "Content block saved." : "Could not save content block.");
        if (response.ok) router.refresh();
      } catch {
        setStatus("Metadata must be valid JSON.");
      }
    });
  };

  const saveQuestion = () => {
    startTransition(async () => {
      try {
        setStatus("");
        const response = await fetch("/api/admin/questions", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...questionForm,
            step: Number(questionForm.step),
            sortOrder: Number(questionForm.sortOrder),
            options: questionForm.options ? JSON.parse(questionForm.options) : null
          })
        });

        setStatus(response.ok ? "Question saved." : "Could not save question.");
        if (response.ok) router.refresh();
      } catch {
        setStatus("Options must be valid JSON.");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Users" value={overview.totalUsers} detail={`${overview.athletes} athletes / ${overview.admins} admins`} />
        <MetricCard title="Tracking logs" value={overview.trackingLogs} detail={`${overview.aiPlans} AI plans generated`} />
        <MetricCard title="Schedule blocks" value={overview.scheduleItems} detail="AI and manual planner items combined" />
        <MetricCard title="Completed onboarding" value={overview.completedOnboarding} detail="Athletes ready for recommendations" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>Users</CardTitle>
                <CardDescription>Search users, review onboarding readiness, and inspect recent tracking behavior.</CardDescription>
              </div>
              <div className="relative w-full md:max-w-sm">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <Input className="pl-10" placeholder="Search users..." value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredUsers.map((user) => (
              <div key={user.id} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-white">{user.name}</p>
                      <Badge variant={user.role === "ADMIN" ? "warning" : "muted"}>{user.role}</Badge>
                    </div>
                    <p className="text-sm text-slate-400">{user.email} • {user.phone}</p>
                    <p className="mt-2 text-sm text-slate-300">
                      {user.athleteProfile
                        ? `${user.athleteProfile.sport} • ${user.athleteProfile.position}`
                        : "No athlete profile yet"}
                    </p>
                  </div>
                  <Badge variant={user.athleteProfile?.onboardingCompleted ? "default" : "warning"}>
                    {user.athleteProfile?.onboardingCompleted ? "Onboarding complete" : "Needs onboarding"}
                  </Badge>
                </div>

                {user.trackingLogs.length ? (
                  <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-sm font-medium text-white">Recent tracking</p>
                    <div className="mt-3 space-y-2">
                      {user.trackingLogs.map((log) => (
                        <div key={log.id} className="flex items-center justify-between text-sm text-slate-300">
                          <span>{formatFriendlyDate(log.date)}</span>
                          <span>{log.trainingType} • {log.durationMinutes} min</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Frontend content manager</CardTitle>
              <CardDescription>Edit hero copy, tips, motivational content, images, and AI prompt templates.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                {contentBlocks.map((item) => (
                  <button
                    type="button"
                    key={item.key}
                    onClick={() => selectContent(item)}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                      selectedContent?.key === item.key
                        ? "border-brand-300/30 bg-brand-400/15 text-white"
                        : "border-white/10 bg-white/5 text-slate-300"
                    }`}
                  >
                    {item.key}
                  </button>
                ))}
              </div>
              <div className="space-y-3 rounded-[24px] border border-white/10 bg-slate-950/40 p-4">
                <AdminField label="Key"><Input value={contentForm.key} onChange={(event) => setContentForm((state) => ({ ...state, key: event.target.value }))} /></AdminField>
                <AdminField label="Type"><Input value={contentForm.type} onChange={(event) => setContentForm((state) => ({ ...state, type: event.target.value }))} /></AdminField>
                <AdminField label="Title"><Input value={contentForm.title} onChange={(event) => setContentForm((state) => ({ ...state, title: event.target.value }))} /></AdminField>
                <AdminField label="Body"><Textarea value={contentForm.body} onChange={(event) => setContentForm((state) => ({ ...state, body: event.target.value }))} /></AdminField>
                <AdminField label="Image URL"><Input value={contentForm.imageUrl} onChange={(event) => setContentForm((state) => ({ ...state, imageUrl: event.target.value }))} /></AdminField>
                <AdminField label="Metadata JSON"><Textarea value={contentForm.metadata} onChange={(event) => setContentForm((state) => ({ ...state, metadata: event.target.value }))} /></AdminField>
                <label className="flex items-center gap-3 text-sm text-slate-300">
                  <input type="checkbox" checked={contentForm.isEnabled} onChange={(event) => setContentForm((state) => ({ ...state, isEnabled: event.target.checked }))} />
                  Section enabled
                </label>
                <Button onClick={saveContent} disabled={isPending}>Save content block</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Onboarding question editor</CardTitle>
              <CardDescription>Adjust labels, descriptions, step ordering, and visibility without touching code.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid max-h-[220px] gap-2 overflow-auto">
                {questions.map((question) => (
                  <button
                    type="button"
                    key={question.slug}
                    onClick={() => selectQuestion(question)}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                      selectedQuestion?.slug === question.slug
                        ? "border-brand-300/30 bg-brand-400/15 text-white"
                        : "border-white/10 bg-white/5 text-slate-300"
                    }`}
                  >
                    {question.slug}
                  </button>
                ))}
              </div>
              <div className="space-y-3 rounded-[24px] border border-white/10 bg-slate-950/40 p-4">
                <AdminField label="Slug"><Input value={questionForm.slug} onChange={(event) => setQuestionForm((state) => ({ ...state, slug: event.target.value }))} /></AdminField>
                <AdminField label="Label"><Input value={questionForm.label} onChange={(event) => setQuestionForm((state) => ({ ...state, label: event.target.value }))} /></AdminField>
                <AdminField label="Description"><Textarea value={questionForm.description} onChange={(event) => setQuestionForm((state) => ({ ...state, description: event.target.value }))} /></AdminField>
                <div className="grid gap-3 sm:grid-cols-3">
                  <AdminField label="Type"><Input value={questionForm.type} onChange={(event) => setQuestionForm((state) => ({ ...state, type: event.target.value }))} /></AdminField>
                  <AdminField label="Step"><Input type="number" value={questionForm.step} onChange={(event) => setQuestionForm((state) => ({ ...state, step: event.target.value }))} /></AdminField>
                  <AdminField label="Sort order"><Input type="number" value={questionForm.sortOrder} onChange={(event) => setQuestionForm((state) => ({ ...state, sortOrder: event.target.value }))} /></AdminField>
                </div>
                <AdminField label="Options JSON"><Textarea value={questionForm.options} onChange={(event) => setQuestionForm((state) => ({ ...state, options: event.target.value }))} /></AdminField>
                <div className="flex flex-wrap gap-4 text-sm text-slate-300">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={questionForm.required} onChange={(event) => setQuestionForm((state) => ({ ...state, required: event.target.checked }))} />
                    Required
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={questionForm.isEnabled} onChange={(event) => setQuestionForm((state) => ({ ...state, isEnabled: event.target.checked }))} />
                    Enabled
                  </label>
                </div>
                <Button variant="secondary" onClick={saveQuestion} disabled={isPending}>Save question</Button>
                {status ? <p className="text-sm text-slate-300">{status}</p> : null}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, detail }: { title: string; value: number; detail: string }) {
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

function AdminField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
