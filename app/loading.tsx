import { Card, CardContent } from "@/components/ui";

export default function Loading() {
  return (
    <div className="container flex min-h-screen items-center justify-center py-16">
      <Card className="w-full max-w-xl">
        <CardContent className="flex min-h-[220px] flex-col items-center justify-center gap-4">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-brand-400/40 border-t-brand-300" />
          <div className="space-y-2 text-center">
            <p className="font-display text-2xl font-semibold text-white">Loading your athlete workspace</p>
            <p className="text-sm text-slate-300">Pulling performance data, schedule blocks, and insights.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
