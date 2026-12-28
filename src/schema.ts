import { z } from "zod";

/** Personal lines this starter kit knows how to intake. */
export const LINES_OF_BUSINESS = ["auto", "home", "flood", "health"] as const;

export const LANGUAGES = ["en", "es"] as const;

export const LEAD_SOURCES = [
  "website",
  "phone",
  "referral",
  "walk-in",
  "social",
  "other",
] as const;

export type LineOfBusiness = (typeof LINES_OF_BUSINESS)[number];
export type Language = (typeof LANGUAGES)[number];
export type LeadSource = (typeof LEAD_SOURCES)[number];

/**
 * NANP E.164: `+1`, area code NXX (not N11), exchange NXX (not N11).
 * Covers the US, Puerto Rico, and other +1 territories.
 */
const e164UsPhone = /^\+1[2-9](?:[02-9]\d|1[02-9])[2-9](?:[02-9]\d|1[02-9])\d{4}$/;
const usZip = /^\d{5}(-\d{4})?$/;

/** Letters, marks, spaces, apostrophes, hyphens, and periods. At least one letter. */
const PERSON_NAME_PATTERN = /^(?=.*\p{L})[\p{L}\p{M} .'-]+$/u;

function hasDisallowedNoteControls(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code === 0x09 || code === 0x0a || code === 0x0d) continue;
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

const personName = z.string().min(1).max(80).regex(PERSON_NAME_PATTERN);

/**
 * A lead that has already been normalized.
 * `consent.tcpa` is a literal `true`: a lead without contact consent does not validate.
 * `consent.recordedAt` and `consent.text` are optional TCPA record fields.
 */
export const leadSchema = z.object({
  contact: z.object({
    firstName: personName,
    lastName: personName,
    email: z.email().max(254),
    phone: z.string().regex(e164UsPhone),
    zip: z.string().regex(usZip),
  }),
  lineOfBusiness: z.enum(LINES_OF_BUSINESS),
  consent: z.object({
    tcpa: z.literal(true),
    recordedAt: z.iso.datetime({ offset: true }).optional(),
    text: z.string().min(1).max(2000).optional(),
  }),
  language: z.enum(LANGUAGES),
  source: z.enum(LEAD_SOURCES),
  notes: z
    .string()
    .max(2000)
    .refine((value) => !hasDisallowedNoteControls(value), { message: "invalid" })
    .optional(),
});

export type Lead = z.infer<typeof leadSchema>;
