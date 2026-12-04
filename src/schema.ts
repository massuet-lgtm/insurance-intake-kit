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

const e164UsPhone = /^\+1[2-9]\d{2}[2-9]\d{6}$/;
const usZip = /^\d{5}(-\d{4})?$/;

/**
 * A lead that has already been normalized.
 * `consent.tcpa` is a literal `true`: a lead without contact consent does not validate.
 */
export const leadSchema = z.object({
  contact: z.object({
    firstName: z.string().min(1).max(80),
    lastName: z.string().min(1).max(80),
    email: z.email().max(254),
    phone: z.string().regex(e164UsPhone),
    zip: z.string().regex(usZip),
  }),
  lineOfBusiness: z.enum(LINES_OF_BUSINESS),
  consent: z.object({
    tcpa: z.literal(true),
  }),
  language: z.enum(LANGUAGES),
  source: z.enum(LEAD_SOURCES),
  notes: z.string().max(2000).optional(),
});

export type Lead = z.infer<typeof leadSchema>;
