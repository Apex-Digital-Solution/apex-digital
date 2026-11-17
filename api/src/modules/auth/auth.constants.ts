export const JWT_ISSUER = 'apex-digital-api';
export const JWT_AUDIENCE = 'apex-digital-admin';
export const REFRESH_COOKIE = 'apex_rt';

/** Failed logins before the account is temporarily locked. */
export const MAX_FAILED_LOGINS = 5;
export const LOCK_MINUTES = 15;
/** A just-rotated refresh token may be replayed within this window (parallel tabs). */
export const REFRESH_REUSE_GRACE_MS = 20_000;

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: string;
}
