"use client";

import type { ReactNode } from "react";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormReturn } from "react-hook-form";
import { Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { z } from "zod";

import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, Progress, Textarea } from "@/components/ui";
import { onboardingSteps, weekdays } from "@/lib/defaults";
import { formatFriendlyDate } from "@/lib/utils";
import { onboardingSchema, scheduleItemSchema, trackingSchema } from "@/lib/validators";

type Question = {
  slug: string;
  label: string;
  description?: string | null;
  type: string;
  step: number;
  options?: string[] | null;
  required: boolean;
};

type TrackingEntry = {
  id: string;
  date: string;
  trainingSummary: string;
  trainingType: string;
  durationMinutes: number;
  intensity: number;
  mood: number;
  energyLevel: number;
  motivationLevel: number;
  sleepHours: number;
  sleepQuality: number;
  waterLiters: number;
  mealsSummary: string;
  recoveryWork: string;
  notes: string | null;
  sorenessLevel: number;
  discomfortNotes: string | null;
  schoolStress: number;
  gamePerformance: string | null;
};

type ScheduleItem = {
  id: string;
  title: string;
  category: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  description: string | null;
  source: "AI" | "MANUAL";
};

const defaultOnboardingValues: z.infer<typeof onboardingSchema> = {
  sport: "",
  position: "",
  age: 16,
  heightCm: 175,
  weightKg: 68,
  goal: "",
  struggles: [],
  schoolStart: "08:00",
  schoolEnd: "15:00",
  trainingDays: [],
  trainingTime: "17:00",
  goesToGym: false,
  workoutDays: [],
  hasCompetitions: true,
  sleepHours: 8,
  nutritionRating: 6,
  waterLiters: 2.5,
  motivationLevel: 7,
  improveFirst: "",
  schoolStress: 5,
  freeTimeHours: 2,
  helpAreas: [],
  injuryHistory: "",
  recoveryHabits: [],
  confidenceLevel: 6,
  consistencyLevel: 6,
  timeManagementStruggles: [],
  equipmentAccess: "Basic gym",
  sleepQuality: 6,
  matchFrequency: "Weekly",
  currentRoutineQuality: 6,
  shortTermGoal: "",
  longTermGoal: ""
};

const defaultTrackingValues: z.infer<typeof trackingSchema> = {
  date: new Date().toISOString().slice(0, 10),
  trainingSummary: "",
  trainingType: "Team session",
  durationMinutes: 75,
  intensity: 7,
  mood: 7,
  energyLevel: 7,
  motivationLevel: 7,
  sleepHours: 8,
  sleepQuality: 7,
  waterLiters: 2.5,
  mealsSummary: "",
  recoveryWork: "",
  notes: "",
  sorenessLevel: 4,
  discomfortNotes: "",
  schoolStress: 5,
  gamePerformance: ""
};

export function OnboardingForm({
  questions,
  initialValues
}: {
  questions: Question[];
  initialValues?: Partial<z.infer<typeof onboardingSchema>> | null;
}) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [serverError, setServerError] = useState("");
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof onboardingSchema>>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      ...defaultOnboardingValues,
      ...initialValues
    }
  });

  const groupedQuestions = useMemo(
    () =>
      onboardingSteps.map((step) => ({
        ...step,
        questions: questions.filter((question) => question.step === step.id)
      })),
    [questions]
  );

  const activeGroup = groupedQuestions.find((step) => step.id === currentStep) || groupedQuestions[0];
  const completion = Math.round((currentStep / onboardingSteps.length) * 100);

  const nextStep = async () => {
    const fields = activeGroup.questions.map((question) => question.slug as keyof z.infer<typeof onboardingSchema>);
    const valid = await form.trigger(fields);
    if (valid) {
      setCurrentStep((value) => Math.min(value + 1, onboardingSteps.length));
    }
  };

  const submit = form.handleSubmit((values) => {
    startTransition(async () => {
      setServerError("");
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      const payload = await response.json();

      if (!response.ok) {
        setServerError(payload.error || "Unable to save onboarding.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    });
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <Badge>Step {currentStep} of {onboardingSteps.length}</Badge>
          <CardTitle>Build your athlete profile</CardTitle>
          <CardDescription>
            We use this to generate schedule suggestions, daily focus tasks, and guidance that fits real life.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Progress value={completion} />
          <div className="space-y-3">
            {groupedQuestions.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setCurrentStep(step.id)}
                className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                  step.id === currentStep
                    ? "border-brand-300/40 bg-brand-400/15 text-white"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/8"
                }`}
              >
                <p className="font-semibold">{step.title}</p>
                <p className="mt-1 text-sm text-slate-400">{step.description}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{activeGroup.title}</CardTitle>
          <CardDescription>{activeGroup.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-8" onSubmit={submit}>
            <div className="grid gap-6 md:grid-cols-2">
              {activeGroup.questions.map((question) => (
                <div key={question.slug} className={question.type === "textarea" || question.type === "chips" ? "md:col-span-2" : ""}>
                  <QuestionField question={question} form={form} />
                </div>
              ))}
            </div>
            {serverError ? <p className="text-sm text-red-300">{serverError}</p> : null}
            <div className="flex flex-wrap justify-between gap-3">
              <Button type="button" variant="secondary" disabled={currentStep === 1 || isPending} onClick={() => setCurrentStep((value) => Math.max(1, value - 1))}>
                Back
              </Button>
              {currentStep < onboardingSteps.length ? (
                <Button type="button" onClick={nextStep} disabled={isPending}>
                  Continue
                </Button>
              ) : (
                <Button type="submit" disabled={isPending}>
                  {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Save profile and generate plan
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function QuestionField({
  question,
  form
}: {
  question: Question;
  form: UseFormReturn<z.infer<typeof onboardingSchema>>;
}) {
  const value = form.watch(question.slug as keyof z.infer<typeof onboardingSchema>) as any;
  const error = (form.formState.errors as Record<string, any>)[question.slug]?.message as string | undefined;

  if (question.type === "chips") {
    const selections = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-3">
        <Label>{question.label}</Label>
        {question.description ? <p className="text-sm text-slate-400">{question.description}</p> : null}
        <div className="flex flex-wrap gap-2">
          {(question.options || []).map((option) => {
            const active = selections.includes(option);
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  const updated = active ? selections.filter((item: string) => item !== option) : [...selections, option];
                  form.setValue(question.slug as any, updated as never, { shouldValidate: true });
                }}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  active ? "border-brand-300/30 bg-brand-400/15 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/8"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
      </div>
    );
  }

  if (question.type === "toggle") {
    return (
      <div className="space-y-3">
        <Label>{question.label}</Label>
        {question.description ? <p className="text-sm text-slate-400">{question.description}</p> : null}
        <div className="flex gap-3">
          {[true, false].map((option) => (
            <button
              key={String(option)}
              type="button"
              onClick={() => form.setValue(question.slug as any, option as never, { shouldValidate: true })}
              className={`rounded-2xl border px-4 py-3 text-sm transition ${
                value === option ? "border-brand-300/30 bg-brand-400/15 text-white" : "border-white/10 bg-white/5 text-slate-300"
              }`}
            >
              {option ? "Yes" : "No"}
            </button>
          ))}
        </div>
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
      </div>
    );
  }

  if (question.type === "single-choice") {
    return (
      <div className="space-y-3">
        <Label>{question.label}</Label>
        {question.description ? <p className="text-sm text-slate-400">{question.description}</p> : null}
        <div className="grid gap-2 sm:grid-cols-2">
          {(question.options || []).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => form.setValue(question.slug as any, option as never, { shouldValidate: true })}
              className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                value === option ? "border-brand-300/30 bg-brand-400/15 text-white" : "border-white/10 bg-white/5 text-slate-300"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
      </div>
    );
  }

  if (question.type === "range") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Label className="mb-0">{question.label}</Label>
          <Badge variant="muted">{value || 0}/10</Badge>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          className="w-full accent-[#34d399]"
          value={value || 5}
          onChange={(event) => form.setValue(question.slug as any, Number(event.target.value) as never, { shouldValidate: true })}
        />
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label>{question.label}</Label>
      {question.description ? <p className="text-sm text-slate-400">{question.description}</p> : null}
      {question.type === "textarea" ? (
        <Textarea {...form.register(question.slug as any)} placeholder="Add your answer..." />
      ) : (
        <Input
          type={question.type === "number" ? "number" : question.type === "time" ? "time" : "text"}
          step={question.slug === "sleepHours" || question.slug === "waterLiters" || question.slug === "freeTimeHours" ? "0.1" : undefined}
          {...form.register(question.slug as any, {
            valueAsNumber: question.type === "number"
          })}
        />
      )}
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
    </div>
  );
}

export function TrackingForm({ entries }: { entries: TrackingEntry[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");
  const form = useForm<z.infer<typeof trackingSchema>>({
    resolver: zodResolver(trackingSchema),
    defaultValues: defaultTrackingValues
  });
  const trackingValidationError = Object.values(form.formState.errors)[0]?.message as string | undefined;

  const loadEntry = (entry?: TrackingEntry) => {
    if (!entry) {
      form.reset(defaultTrackingValues);
      return;
    }

    form.reset({
      date: entry.date.slice(0, 10),
      trainingSummary: entry.trainingSummary,
      trainingType: entry.trainingType,
      durationMinutes: entry.durationMinutes,
      intensity: entry.intensity,
      mood: entry.mood,
      energyLevel: entry.energyLevel,
      motivationLevel: entry.motivationLevel,
      sleepHours: entry.sleepHours,
      sleepQuality: entry.sleepQuality,
      waterLiters: entry.waterLiters,
      mealsSummary: entry.mealsSummary,
      recoveryWork: entry.recoveryWork,
      notes: entry.notes || "",
      sorenessLevel: entry.sorenessLevel,
      discomfortNotes: entry.discomfortNotes || "",
      schoolStress: entry.schoolStress,
      gamePerformance: entry.gamePerformance || ""
    });
  };

  const submit = form.handleSubmit((values) => {
    startTransition(async () => {
      setServerError("");
      const response = await fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      const payload = await response.json();

      if (!response.ok) {
        setServerError(payload.error || "Could not save tracking entry.");
        return;
      }

      router.refresh();
    });
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <Card>
        <CardHeader>
          <CardTitle>Daily performance log</CardTitle>
          <CardDescription>Track training, recovery, hydration, sleep, mood, and school load in one daily check-in.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={submit}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Date"><Input type="date" {...form.register("date")} /></Field>
              <Field label="Training type"><Input {...form.register("trainingType")} /></Field>
              <div className="md:col-span-2">
                <Field label="What did you train?"><Textarea {...form.register("trainingSummary")} /></Field>
              </div>
              <Field label="Duration (minutes)"><Input type="number" {...form.register("durationMinutes", { valueAsNumber: true })} /></Field>
              <Field label="Meals / nutrition"><Textarea {...form.register("mealsSummary")} /></Field>
              <RangeField label="Intensity" value={form.watch("intensity")} onChange={(value) => form.setValue("intensity", value)} />
              <RangeField label="Mood" value={form.watch("mood")} onChange={(value) => form.setValue("mood", value)} />
              <RangeField label="Energy" value={form.watch("energyLevel")} onChange={(value) => form.setValue("energyLevel", value)} />
              <RangeField label="Motivation" value={form.watch("motivationLevel")} onChange={(value) => form.setValue("motivationLevel", value)} />
              <Field label="Sleep hours"><Input type="number" step="0.1" {...form.register("sleepHours", { valueAsNumber: true })} /></Field>
              <RangeField label="Sleep quality" value={form.watch("sleepQuality")} onChange={(value) => form.setValue("sleepQuality", value)} />
              <Field label="Water intake (L)"><Input type="number" step="0.1" {...form.register("waterLiters", { valueAsNumber: true })} /></Field>
              <RangeField label="Soreness" value={form.watch("sorenessLevel")} onChange={(value) => form.setValue("sorenessLevel", value)} />
              <RangeField label="School stress" value={form.watch("schoolStress")} onChange={(value) => form.setValue("schoolStress", value)} />
              <div className="md:col-span-2">
                <Field label="Recovery work"><Textarea {...form.register("recoveryWork")} /></Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Notes"><Textarea {...form.register("notes")} /></Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Discomfort or soreness notes"><Textarea {...form.register("discomfortNotes")} /></Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Game or match performance"><Textarea {...form.register("gamePerformance")} /></Field>
              </div>
            </div>
            {trackingValidationError ? <p className="text-sm text-red-300">{trackingValidationError}</p> : null}
            {serverError ? <p className="text-sm text-red-300">{serverError}</p> : null}
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save daily entry
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Edit previous entries</CardTitle>
          <CardDescription>Load a recent day into the form to update it.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="secondary" className="w-full justify-center" type="button" onClick={() => loadEntry()}>
            New blank entry
          </Button>
          {entries.slice(0, 10).map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => loadEntry(entry)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:bg-white/8"
            >
              <p className="font-medium text-white">{formatFriendlyDate(entry.date)}</p>
              <p className="mt-1 text-sm text-slate-400">{entry.trainingType}</p>
            </button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ScheduleEditor({
  schedule,
  recommendationSummary
}: {
  schedule: ScheduleItem[];
  recommendationSummary?: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");
  const form = useForm<z.infer<typeof scheduleItemSchema>>({
    resolver: zodResolver(scheduleItemSchema),
    defaultValues: {
      title: "",
      category: "Study",
      dayOfWeek: "Monday",
      startTime: "16:00",
      endTime: "17:00",
      description: "",
      source: "MANUAL"
    }
  });
  const scheduleValidationError = Object.values(form.formState.errors)[0]?.message as string | undefined;

  const aiItems = schedule.filter((item) => item.source === "AI");
  const manualItems = schedule.filter((item) => item.source === "MANUAL");

  const submit = form.handleSubmit((values) => {
    startTransition(async () => {
      setServerError("");
      const response = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      const payload = await response.json();

      if (!response.ok) {
        setServerError(payload.error || "Could not save schedule item.");
        return;
      }

      form.reset({
        title: "",
        category: "Study",
        dayOfWeek: "Monday",
        startTime: "16:00",
        endTime: "17:00",
        description: "",
        source: "MANUAL"
      });
      router.refresh();
    });
  });

  const regenerate = () => {
    startTransition(async () => {
      await fetch("/api/analysis", { method: "POST" });
      router.refresh();
    });
  };

  const removeItem = (id: string) => {
    startTransition(async () => {
      await fetch(`/api/schedule?id=${id}`, { method: "DELETE" });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Badge>AI planner</Badge>
          <CardTitle>Recommended weekly structure</CardTitle>
          <CardDescription>{recommendationSummary || "Generate a weekly plan using onboarding data, daily habits, and recovery priorities."}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button onClick={regenerate} disabled={isPending}>
              <Sparkles className="mr-2 h-4 w-4" />
              Regenerate AI schedule
            </Button>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {weekdays.map((day) => {
              const dayItems = [...aiItems, ...manualItems].filter((item) => item.dayOfWeek === day);

              return (
                <Card key={day} className="bg-white/4">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{day}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {dayItems.length ? dayItems.map((item) => (
                      <div key={item.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium text-white">{item.title}</p>
                            <p className="text-sm text-slate-400">
                              {item.startTime} - {item.endTime} • {item.category}
                            </p>
                          </div>
                          <Badge variant={item.source === "AI" ? "default" : "muted"}>{item.source}</Badge>
                        </div>
                        {item.description ? <p className="mt-2 text-sm text-slate-300">{item.description}</p> : null}
                        {item.source === "MANUAL" ? (
                          <button type="button" className="mt-3 inline-flex items-center gap-2 text-xs text-red-300" onClick={() => removeItem(item.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        ) : null}
                      </div>
                    )) : (
                      <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-slate-400">
                        Open space for recovery, study, or free time.
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add manual schedule block</CardTitle>
          <CardDescription>Add study, meals, free time, recovery, or custom blocks on top of the AI plan.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
            <Field label="Title"><Input {...form.register("title")} /></Field>
            <Field label="Category"><Input {...form.register("category")} /></Field>
            <Field label="Day">
              <select className="flex h-12 w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-sm text-white" {...form.register("dayOfWeek")}>
                {weekdays.map((day) => <option key={day}>{day}</option>)}
              </select>
            </Field>
            <Field label="Start time"><Input type="time" {...form.register("startTime")} /></Field>
            <Field label="End time"><Input type="time" {...form.register("endTime")} /></Field>
            <div className="md:col-span-2">
              <Field label="Description"><Textarea {...form.register("description")} /></Field>
            </div>
            {scheduleValidationError ? <p className="md:col-span-2 text-sm text-red-300">{scheduleValidationError}</p> : null}
            {serverError ? <p className="md:col-span-2 text-sm text-red-300">{serverError}</p> : null}
            <div className="md:col-span-2">
              <Button type="submit" disabled={isPending}>
                <Plus className="mr-2 h-4 w-4" />
                Save manual block
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function RangeField({
  label,
  value,
  onChange
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label className="mb-0">{label}</Label>
        <Badge variant="muted">{value}/10</Badge>
      </div>
      <input type="range" min={1} max={10} value={value} onChange={(event) => onChange(Number(event.target.value))} className="w-full accent-[#34d399]" />
    </div>
  );
}
