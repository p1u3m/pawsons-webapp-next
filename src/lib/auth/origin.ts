type HeaderReader = { get(name: string): string | null };

/**
 * The public address of the site from request headers, also behind a proxy; 0.0.0.0 (dev)
 * becomes localhost. `fallbackOrigin` is used when the request names no host.
 */
export function originFromHeaders(headers: HeaderReader, fallbackOrigin: string) {
  const fallback = new URL(fallbackOrigin);
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  const proto = headers.get("x-forwarded-proto") ?? fallback.protocol.replace(":", "");
  const origin = host && !host.includes("0.0.0.0") ? `${proto}://${host}` : fallback.origin;
  return origin.replace("0.0.0.0", "localhost");
}

/** The public address of the site for a route handler. */
export function publicOrigin(request: Request) {
  return originFromHeaders(request.headers, request.url);
}
