const buckets = new Map<string, number[]>();

export function isRateLimited({
  identifier,
  bucket,
  limit,
  windowMs
}: {
  identifier: string;
  bucket: string;
  limit: number;
  windowMs: number;
}) {
  const key = `${bucket}:${identifier}`;
  const now = Date.now();
  const windowStart = now - windowMs;
  const existing = buckets.get(key) || [];
  const recent = existing.filter((timestamp) => timestamp > windowStart);

  if (recent.length >= limit) {
    buckets.set(key, recent);
    return true;
  }

  recent.push(now);
  buckets.set(key, recent);
  return false;
}

export function requestIdentifier(request: Request) {
  return request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "local";
}
