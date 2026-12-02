import { describe, expect, it } from 'vitest';
import { getSessionCookieOptions, SESSION_TTL_MS } from './session-cookie.js';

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
