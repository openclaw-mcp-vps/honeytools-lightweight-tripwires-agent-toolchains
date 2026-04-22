export const ACCESS_COOKIE_NAME = "honeytools_access";

export function isValidStripeSessionId(sessionId: string): boolean {
  return /^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId);
}
