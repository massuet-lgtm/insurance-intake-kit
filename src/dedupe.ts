import { LINES_OF_BUSINESS, type LineOfBusiness } from "./schema";
import { normalizeEmail, normalizeUsPhone } from "./normalize";

const LINE_SET = new Set<string>(LINES_OF_BUSINESS);

function isLineOfBusiness(value: string): value is LineOfBusiness {
  return LINE_SET.has(value);
}

/**
 * Stable intake key: normalized US phone, normalized email, and line of business,
 * joined with `|`.
 *
 * The same person asking for auto and home produces two keys. Two people who
 * share a phone and an email collide. This is a starter dedupe key, not a
 * household identity.
 *
 * Returns `null` when the phone, the email, or the line cannot be normalized.
 */
export function dedupeKey(input: {
  phone: string;
  email: string;
  lineOfBusiness: string;
}): string | null {
  const phone = normalizeUsPhone(input.phone);
  const email = normalizeEmail(input.email);
  if (!phone || !email || !isLineOfBusiness(input.lineOfBusiness)) return null;
  return `${phone}|${email}|${input.lineOfBusiness}`;
}
