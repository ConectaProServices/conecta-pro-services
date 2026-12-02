import { describe, expect, it } from 'vitest';
import {
  getSessionCookieOptions,
  getSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
} from './session-cookie.js';

describe('getSessionCookieOptions (UC06 F04)', () => {
  it('sets the approved cookie attributes and enables Secure only for HTTPS', () => {
    expect(getSessionCookieOptions(false)).toEqual({
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_TTL_MS,
      secure: false,
    });
    expect(getSessionCookieOptions(true).secure).toBe(true);
  });
});

describe('getSessionToken (UC06 F05)', () => {
  it('reads the session token from the cookie header without changing it', () => {
    expect(
      getSessionToken(`other=value; ${SESSION_COOKIE_NAME}=token_value-123`),
    ).toBe('token_value-123');
  });

  it('returns undefined when the session cookie is absent or empty', () => {
    expect(getSessionToken('other=value')).toBeUndefined();
    expect(getSessionToken(`${SESSION_COOKIE_NAME}=`)).toBeUndefined();
    expect(getSessionToken(undefined)).toBeUndefined();
  });
});
