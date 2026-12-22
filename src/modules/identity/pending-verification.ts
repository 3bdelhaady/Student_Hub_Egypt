// The address a person just registered or tried to sign in with, kept in this tab only, so the
// verification screen can resend without asking them to type it again. An unverified account
// never holds a session, so this is the only handle the browser has on it.
export type PendingVerification = { email: string; callbackURL: string };
const storageKey = 'studenthub.pending-verification';
export function rememberPendingVerification(value: PendingVerification) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // Storage can be unavailable; the screen then falls back to asking for the address.
  }
}
export function readPendingVerification(): PendingVerification | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingVerification>;
    if (
      typeof parsed.email !== 'string' ||
      parsed.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+$/.test(parsed.email)
    )
      return null;
    const callbackURL = typeof parsed.callbackURL === 'string' ? parsed.callbackURL : '';
    const sameSite =
      callbackURL.startsWith('/') &&
      !callbackURL.startsWith('//') &&
      !callbackURL.startsWith('/\\');
    return { email: parsed.email, callbackURL: sameSite ? callbackURL : '/account' };
  } catch {
    return null;
  }
}
