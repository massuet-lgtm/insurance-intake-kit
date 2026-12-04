import { dedupeKey } from "./dedupe";
import { translate, type ErrorCode } from "./i18n";
import { normalizeEmail, normalizePersonName, normalizeUsPhone, normalizeUsZip } from "./normalize";
import { leadSchema, type Language, type Lead } from "./schema";

export type FieldError = {
  path: string;
  code: ErrorCode;
  message: string;
};

export type ValidationResult =
  | { ok: true; lead: Lead; dedupeKey: string }
  | { ok: false; errors: FieldError[] };

type IssueLike = {
  code?: string;
  path: readonly PropertyKey[];
  message: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function preprocessLead(input: unknown): unknown {
  if (!isRecord(input)) return input;
  const next: Record<string, unknown> = { ...input };

  if (isRecord(input.contact)) {
    const contact: Record<string, unknown> = { ...input.contact };
    if (typeof contact.firstName === "string") {
      contact.firstName = normalizePersonName(contact.firstName);
    }
    if (typeof contact.lastName === "string") {
      contact.lastName = normalizePersonName(contact.lastName);
    }
    if (typeof contact.email === "string") {
      contact.email = normalizeEmail(contact.email) ?? contact.email.trim().toLowerCase();
    }
    if (typeof contact.phone === "string") {
      contact.phone = normalizeUsPhone(contact.phone) ?? contact.phone.trim();
    }
    if (typeof contact.zip === "string") {
      contact.zip = normalizeUsZip(contact.zip) ?? contact.zip.trim();
    }
    next.contact = contact;
  }

  if (typeof next.notes === "string") {
    const notes = next.notes.trim();
    if (notes === "") delete next.notes;
    else next.notes = notes;
  }

  return next;
}

function valueAt(input: unknown, path: readonly PropertyKey[]): unknown {
  let current: unknown = input;
  for (const key of path) {
    if (typeof current !== "object" || current === null) return undefined;
    if (typeof key !== "string" && typeof key !== "number") return undefined;
    current = (current as Record<string, unknown>)[String(key)];
  }
  return current;
}

function isBlank(value: unknown): boolean {
  return value === undefined || value === null || (typeof value === "string" && value.trim() === "");
}

function codeFor(path: string, issue: IssueLike, value: unknown): ErrorCode {
  if (path === "") return "invalid";
  if (path === "consent" || path === "consent.tcpa") return "tcpa";
  if (path === "lineOfBusiness") return "lineOfBusiness";
  if (path === "language") return "language";
  if (path === "source") return "source";

  if (path === "contact.email") return isBlank(value) ? "required" : "email";
  if (path === "contact.phone") return isBlank(value) ? "required" : "phone";
  if (path === "contact.zip") return isBlank(value) ? "required" : "zip";

  if (path === "notes") return issue.code === "too_big" ? "tooLong" : "invalid";

  if (path === "contact.firstName" || path === "contact.lastName") {
    if (issue.code === "too_big") return "tooLong";
    if (issue.code === "too_small" || isBlank(value)) return "required";
    return "invalid";
  }

  if (issue.code === "too_big") return "tooLong";
  if (issue.code === "too_small" || isBlank(value)) return "required";
  return "invalid";
}

function toFieldErrors(issues: readonly IssueLike[], input: unknown, language: Language): FieldError[] {
  const errors: FieldError[] = [];
  const seen = new Set<string>();

  for (const issue of issues) {
    const path = issue.path.map((part) => String(part)).join(".");
    if (seen.has(path)) continue;
    seen.add(path);
    const code = codeFor(path, issue, valueAt(input, issue.path));
    errors.push({
      path,
      code,
      message: translate(language, `errors.${code}`),
    });
  }

  return errors;
}

/**
 * Normalize contact fields, then validate the lead.
 * `language` chooses the error messages. It is separate from the lead's
 * own `language` preference.
 */
export function validateLead(input: unknown, language: Language = "en"): ValidationResult {
  const messageLanguage: Language = language === "es" ? "es" : "en";
  const prepared = preprocessLead(input);
  const parsed = leadSchema.safeParse(prepared);

  if (!parsed.success) {
    return { ok: false, errors: toFieldErrors(parsed.error.issues, prepared, messageLanguage) };
  }

  const key = dedupeKey({
    phone: parsed.data.contact.phone,
    email: parsed.data.contact.email,
    lineOfBusiness: parsed.data.lineOfBusiness,
  });

  if (!key) {
    throw new Error("Validated lead did not produce a dedupe key.");
  }

  return { ok: true, lead: parsed.data, dedupeKey: key };
}
