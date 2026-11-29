const DEFAULT_ALLOWED_ORIGIN = "http://localhost:3000";

export function createCorsHeaders(request: Request, configuredOrigins?: string): Headers {
  const allowedOrigins = configuredOrigins === undefined
    ? [DEFAULT_ALLOWED_ORIGIN]
    : configuredOrigins.split(",").map(origin => origin.trim()).filter(Boolean);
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
