"use client";

import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowRight, BrainCircuit, CalendarCheck2, Flame, MoonStar, ShieldCheck, Trophy } from "lucide-react";
import { motion } from "framer-motion";

import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, SectionHeading } from "@/components/ui";

type ContentBlock = {
  key: string;
  title: string;
  body: string;
  imageUrl: string | null;
  isEnabled: boolean;
  metadata: any;
};

const iconMap = [BrainCircuit, CalendarCheck2, Activity, MoonStar, Trophy, ShieldCheck];

export function LandingPage({ content }: { content: ContentBlock[] }) {
  const hero = content.find((item) => item.key === "landing.hero");
  const features = content.find((item) => item.key === "landing.features");
  const testimonials = content.find((item) => item.key === "landing.testimonials");
  const cta = content.find((item) => item.key === "landing.cta");

  return (
    <div className="overflow-hidden">
      <header className="container py-6">
        <div className="flex items-center justify-between gap-4 rounded-full border border-white/10 bg-white/6 px-5 py-3 backdrop-blur-xl">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-400/15">
              <Flame className="h-5 w-5 text-brand-100" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold text-white">Athlete Performance App</p>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Performance OS</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#testimonials" className="hover:text-white">Stories</a>
            <a href="#cta" className="hover:text-white">Start</a>
          </nav>

          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Create account</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="pb-16">
        {hero?.isEnabled !== false ? (
          <section className="container py-8 md:py-14">
            <div className="grid items-center gap-8 lg:grid-cols-[1.12fr_0.88fr]">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="space-y-8"
              >
                <div className="space-y-5">
                  <Badge>{hero?.metadata?.eyebrow || "AI-powered athlete operating system"}</Badge>
                  <h1 className="max-w-3xl font-display text-5xl font-semibold tracking-tight text-white text-balance md:text-7xl">
                    {hero?.title}
                  </h1>
                  <p className="max-w-2xl text-lg leading-8 text-slate-300">{hero?.body}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button size="lg" asChild>
                    <Link href="/register">
                      {hero?.metadata?.primaryCta || "Create your account"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="secondary" asChild>
                    <Link href="/login">{hero?.metadata?.secondaryCta || "See dashboard"}</Link>
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(hero?.metadata?.chips || []).map((chip: string) => (
                    <Badge key={chip} variant="muted">
                      {chip}
                    </Badge>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  {(hero?.metadata?.stats || []).map((stat: { value: string; label: string }) => (
                    <Card key={stat.label} className="metric-glow">
                      <CardContent className="space-y-2 p-5">
                        <p className="font-display text-3xl font-semibold text-white">{stat.value}</p>
                        <p className="text-sm leading-6 text-slate-300">{stat.label}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.1 }}
              >
                <Card className="overflow-hidden bg-hero-grid p-4">
                  <div className="glass-line rounded-[28px] border border-white/10 bg-slate-950/55 p-4">
                    <div className="rounded-[24px] border border-white/10 bg-gradient-to-br from-slate-950/95 to-slate-900/80 p-4">
                      <Image
                        src={hero?.imageUrl || "/hero-athlete.svg"}
                        alt="Athlete hero visual"
                        width={900}
                        height={780}
                        className="h-auto w-full rounded-[20px]"
                        priority
                      />
                    </div>
                  </div>
                </Card>
              </motion.div>
            </div>
          </section>
        ) : null}

        {features?.isEnabled !== false ? (
          <section id="features" className="container py-16">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-6">
                <SectionHeading
                  eyebrow="Why Athletes Use It"
                  title={features?.title || "Everything a serious young athlete needs"}
                  description={features?.body}
                />
                <Card className="overflow-hidden">
                  <Image
                    src={features?.imageUrl || "/dashboard-preview.svg"}
                    alt="Dashboard preview"
                    width={900}
                    height={760}
                    className="h-auto w-full"
                  />
                </Card>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {(features?.metadata?.items || []).map((item: { title: string; body: string }, index: number) => {
                  const Icon = iconMap[index % iconMap.length];

                  return (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="h-full">
                        <CardHeader>
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-400/15 text-brand-100">
                            <Icon className="h-5 w-5" />
                          </div>
                          <CardTitle>{item.title}</CardTitle>
                          <CardDescription>{item.body}</CardDescription>
                        </CardHeader>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}

        {testimonials?.isEnabled !== false ? (
          <section id="testimonials" className="container py-16">
            <SectionHeading
              eyebrow="Athlete Stories"
              title={testimonials?.title || "Built for athletes balancing ambition with real life."}
              description={testimonials?.body}
              align="center"
            />

            <div className="mt-10 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="grid gap-4 md:grid-cols-3">
                {(testimonials?.metadata?.items || []).map(
                  (item: { quote: string; name: string; role: string }) => (
                    <Card key={item.name} className="h-full">
                      <CardContent className="flex h-full flex-col justify-between gap-6 p-6">
                        <p className="text-base leading-7 text-slate-100">“{item.quote}”</p>
                        <div>
                          <p className="font-semibold text-white">{item.name}</p>
                          <p className="text-sm text-slate-400">{item.role}</p>
                        </div>
                      </CardContent>
                    </Card>
                  )
                )}
              </div>

              <Card className="overflow-hidden">
                <Image
                  src={testimonials?.imageUrl || "/recovery-visual.svg"}
                  alt="Recovery visual"
                  width={900}
                  height={760}
                  className="h-full w-full object-cover"
                />
              </Card>
            </div>
          </section>
        ) : null}

        {cta?.isEnabled !== false ? (
          <section id="cta" className="container py-16">
            <Card className="overflow-hidden bg-hero-grid">
              <div className="grid items-center gap-6 p-6 md:p-10 lg:grid-cols-[1fr_420px]">
                <div className="space-y-6">
                  <SectionHeading title={cta?.title} description={cta?.body} />
                  <div className="flex flex-wrap gap-3">
                    <Button size="lg" asChild>
                      <Link href="/register">{cta?.metadata?.primaryCta || "Build my athlete profile"}</Link>
                    </Button>
                    <Button size="lg" variant="secondary" asChild>
                      <Link href="/login">{cta?.metadata?.secondaryCta || "Go to login"}</Link>
                    </Button>
                  </div>
                </div>
                <div className="rounded-[28px] border border-white/10 bg-slate-950/50 p-4">
                  <Image
                    src={cta?.imageUrl || "/training-visual.svg"}
                    alt="Training visual"
                    width={840}
                    height={720}
                    className="h-auto w-full rounded-[24px]"
                  />
                </div>
              </div>
            </Card>
          </section>
        ) : null}
      </main>

      <footer className="container pb-10 pt-6">
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm text-slate-400 md:flex-row">
          <p>Athlete Performance App. Premium planning, tracking, and motivation for serious young athletes.</p>
          <div className="flex gap-4">
            <Link href="/register" className="hover:text-white">Create account</Link>
            <Link href="/login" className="hover:text-white">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
