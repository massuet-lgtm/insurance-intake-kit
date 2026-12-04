/**
 * Intake normalizers.
 *
 * Phone numbers become US E.164 (`+1` and 10 digits). Emails are trimmed and
 * lowercased. ZIP codes become `12345` or `12345-6789`. Names get simple
 * title case: Spanish and Portuguese particles stay lowercase when they are
 * not the only word, and the letter after an apostrophe is capitalized
 * (`O'Brien`). Prefixes such as Mc and Mac are not special-cased.
 */

const NAME_LOCALE = "es";

/** Lowercase when the name has more than one word. */
const NAME_PARTICLES = new Set([
  "de",
  "del",
  "la",
  "las",
  "los",
  "y",
  "e",
  "da",
  "do",
  "das",
  "dos",
  "van",
  "von",
  "der",
  "di",
  "den",
]);

const EMAIL_PATTERN =
  /^(?:[a-z0-9_'+-]+\.)*[a-z0-9_'+-]*[a-z0-9_+-]@(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/;

function capitalize(lower: string): string {
  if (!lower) return "";
  return lower.charAt(0).toLocaleUpperCase(NAME_LOCALE) + lower.slice(1);
}

function titleCaseToken(lower: string): string {
  if (!lower.includes("'")) return capitalize(lower);
  return lower.split("'").map((part) => capitalize(part)).join("'");
}

function formatNameWord(word: string, allowParticle: boolean): string {
  const lower = word.toLocaleLowerCase(NAME_LOCALE);
  if (word.includes("-")) {
    return lower
      .split("-")
      .map((part) => titleCaseToken(part))
      .join("-");
  }
  if (allowParticle && NAME_PARTICLES.has(lower)) return lower;
  return titleCaseToken(lower);
}

export function normalizePersonName(input: string): string {
  const cleaned = input.trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  const words = cleaned.split(" ");
  const allowParticle = words.length > 1;
  return words.map((word) => formatNameWord(word, allowParticle)).join(" ");
}

/**
 * Accepts a US phone number written with spaces, dashes, dots, or parentheses.
 * Returns `+1` plus the 10-digit national number, or `null` when the value
 * is not a US number. Extensions and letters are rejected.
 */
export function normalizeUsPhone(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed || /[a-z]/i.test(trimmed)) return null;

  const digits = trimmed.replace(/\D/g, "");
  let national = digits;
  if (national.length === 11 && national.startsWith("1")) {
    national = national.slice(1);
  }
  if (national.length !== 10) return null;

  const area = national.slice(0, 3);
  const exchange = national.charAt(3);
  const areaFirst = area.charAt(0);
  if (areaFirst < "2" || exchange < "2") return null;
  // N11 codes (211, 311, 411, 511, 611, 711, 811, 911) are not geographic numbers.
  if (area.endsWith("11")) return null;

  return `+1${national}`;
}

/** Trim, lowercase, and accept a practical email address. */
export function normalizeEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  if (!email || email.length > 254 || email.includes("|")) return null;
  if (!EMAIL_PATTERN.test(email)) return null;
  return email;
}

/** `12345`, `12345-6789`, and `123456789` all become a canonical ZIP. */
export function normalizeUsZip(input: string): string | null {
  const compact = input.trim().replace(/\s+/g, "");
  const match = /^(\d{5})(?:-?(\d{4}))?$/.exec(compact);
  if (!match) return null;
  const zip5 = match[1];
  const plus4 = match[2];
  if (!zip5) return null;
  return plus4 ? `${zip5}-${plus4}` : zip5;
}
