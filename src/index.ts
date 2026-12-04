/** Bilingual lead-intake starter for small independent insurance agencies. */
export const VERSION = "0.1.0";

export {
  LEAD_SOURCES,
  LANGUAGES,
  LINES_OF_BUSINESS,
  leadSchema,
  type Language,
  type Lead,
  type LeadSource,
  type LineOfBusiness,
} from "./schema";

export {
  normalizeEmail,
  normalizePersonName,
  normalizeUsPhone,
  normalizeUsZip,
} from "./normalize";

export { dedupeKey } from "./dedupe";

export { messages, translate, type ErrorCode, type MessageTree } from "./i18n";

export {
  checklists,
  getChecklist,
  type BilingualText,
  type ChecklistItem,
} from "./checklists";

export { validateLead, type FieldError, type ValidationResult } from "./validate";
