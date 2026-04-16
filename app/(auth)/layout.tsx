import type { ReactNode } from "react";
import Image from "next/image";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container grid min-h-screen items-center gap-8 py-8 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="hidden lg:block">
        <div className="glass-line rounded-[32px] border border-white/10 bg-hero-grid p-6">
          <div className="rounded-[28px] border border-white/10 bg-slate-950/55 p-6">
            <p className="font-display text-5xl font-semibold text-white">Build the routine behind your best performance.</p>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              Track what matters, organize your week, and get AI-supported structure that fits sport, school, and recovery.
            </p>
            <div className="mt-8 rounded-[28px] border border-white/10 bg-slate-950/60 p-4">
              <Image
                src="/hero-athlete.svg"
                alt="Athlete visual"
                width={920}
                height={780}
                className="h-auto w-full rounded-[24px]"
                priority
              />
            </div>
          </div>
        </div>
      </div>
      <div>{children}</div>
    </div>
  );
}
