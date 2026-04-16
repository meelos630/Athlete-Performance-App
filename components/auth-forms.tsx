"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { z } from "zod";

import { Button, Input, Label } from "@/components/ui";
import { loginSchema, registerSchema } from "@/lib/validators";

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: ""
    }
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      setServerError("");
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });

      const payload = await response.json();

      if (!response.ok) {
        setServerError(payload.error || "Unable to create your account.");
        return;
      }

      const loginResult = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false
      });

      if (loginResult?.error) {
        setServerError("Account created, but automatic sign-in failed. Please log in manually.");
        router.push("/login");
        return;
      }

      router.push("/onboarding");
      router.refresh();
    });
  });

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <Field label="Full name" error={form.formState.errors.fullName?.message}>
        <Input placeholder="Luka Petrovic" {...form.register("fullName")} />
      </Field>
      <Field label="Email" error={form.formState.errors.email?.message}>
        <Input type="email" placeholder="athlete@email.com" {...form.register("email")} />
      </Field>
      <Field label="Phone number" error={form.formState.errors.phone?.message}>
        <Input placeholder="+36 30 555 0123" {...form.register("phone")} />
      </Field>
      <Field label="Password" error={form.formState.errors.password?.message}>
        <Input type="password" placeholder="Strong password" {...form.register("password")} />
      </Field>
      {serverError ? <p className="text-sm text-red-300">{serverError}</p> : null}
      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Create athlete account
      </Button>
      <p className="text-sm text-slate-400">
        Already have an account?{" "}
        <Link href="/login" className="text-brand-200 hover:text-white">
          Log in
        </Link>
      </p>
    </form>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      setServerError("");
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false
      });

      if (result?.error) {
        setServerError("Email or password is incorrect.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    });
  });

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <Field label="Email" error={form.formState.errors.email?.message}>
        <Input type="email" placeholder="athlete@email.com" {...form.register("email")} />
      </Field>
      <Field label="Password" error={form.formState.errors.password?.message}>
        <Input type="password" placeholder="Enter your password" {...form.register("password")} />
      </Field>
      {serverError ? <p className="text-sm text-red-300">{serverError}</p> : null}
      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Log in
      </Button>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
        <p className="font-semibold text-white">Seeded demo accounts</p>
        <p>
          Admin: <code>admin@athleteapp.dev</code> / <code>Admin1234!</code>
        </p>
        <p>
          Athlete: <code>athlete@athleteapp.dev</code> / <code>Athlete1234!</code>
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
      {error ? <p className="mt-2 text-sm text-red-300">{error}</p> : null}
    </div>
  );
}
