"use client";

import { useEffect } from "react";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container flex min-h-screen items-center justify-center py-16">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Something interrupted the athlete flow</CardTitle>
          <CardDescription>
            The app hit an unexpected problem while loading this page. You can retry safely.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <pre className="overflow-x-auto rounded-2xl bg-slate-950/60 p-4 text-xs text-slate-300">
            {error.message}
          </pre>
          <Button onClick={reset} className="w-fit">
            Retry page
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
