/** The public address of the site, also behind a proxy; 0.0.0.0 (dev) becomes localhost. */
export function publicOrigin(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const origin = host && !host.includes("0.0.0.0") ? `${proto}://${host}` : url.origin;
  return origin.replace("0.0.0.0", "localhost");
}
