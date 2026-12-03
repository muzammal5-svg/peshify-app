// Local Qanoon Guide development may run on either Next.js port.
const LOCAL_DEVELOPMENT_ORIGINS = [
  "http://localhost:3000",
  "http://localhost:3001",
];

export function createCorsHeaders(request: Request, configuredOrigins?: string): Headers {
  const configured = configuredOrigins?.split(",").map(origin => origin.trim()).filter(Boolean) ?? [];
  // Keep exact-origin matching; configured production origins are added to the
  // small, explicit localhost development allowlist.
  const allowedOrigins = [...new Set([...LOCAL_DEVELOPMENT_ORIGINS, ...configured])];
  const headers = new Headers({
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  });
  const origin = request.headers.get("Origin");
  if (origin && allowedOrigins.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }
  return headers;
}

export function addCorsHeaders(
  request: Request,
  response: Response,
  configuredOrigins?: string,
): Response {
  const headers = new Headers(response.headers);
  const cors = createCorsHeaders(request, configuredOrigins);
  cors.forEach((value, name) => {
    if (name.toLowerCase() !== "vary") headers.set(name, value);
  });

  const varyValues = [
    ...(headers.get("Vary") ?? "").split(","),
    ...(cors.get("Vary") ?? "").split(","),
  ].map(value => value.trim()).filter(Boolean);
  headers.set("Vary", [...new Set(varyValues)].join(", "));

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
