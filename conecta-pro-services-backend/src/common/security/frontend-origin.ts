export function getFrontendOrigin(): string {
  const origin = process.env.FRONTEND_ORIGIN;
  if (!origin) {
    throw new Error('FRONTEND_ORIGIN must be configured with the allowed frontend origin.');
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    throw new Error('FRONTEND_ORIGIN must be a valid origin URL.');
  }

  if (parsedOrigin.origin !== origin) {
    throw new Error('FRONTEND_ORIGIN must contain only the origin, without a path or trailing slash.');
  }

  return origin;
}
