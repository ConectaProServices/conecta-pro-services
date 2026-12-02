import type { CookieOptions } from 'express';

export const SESSION_COOKIE_NAME = 'conectapro.sid';
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export function getSessionCookieOptions(secure: boolean): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS,
    secure,
  };
}

export function getSessionToken(
  cookieHeader: string | undefined,
): string | undefined {
  if (!cookieHeader) {
    return undefined;
  }

  const cookiePrefix = `${SESSION_COOKIE_NAME}=`;
  for (const cookie of cookieHeader.split(';')) {
    const trimmedCookie = cookie.trim();
    if (trimmedCookie.startsWith(cookiePrefix)) {
      return trimmedCookie.slice(cookiePrefix.length) || undefined;
    }
  }

  return undefined;
}
