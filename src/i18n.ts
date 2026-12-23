import type { Language, LeadSource, LineOfBusiness } from "./schema";

/**
 * Labels and validation messages for the lead form.
 * English and Spanish have the same keys. `translate` reads a dotted path
 * such as `labels.lob.auto` or `errors.phone`.
 */

const en = {
  labels: {
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Mobile phone",
    zip: "ZIP code",
    lineOfBusiness: "Line of business",
    tcpa: "I agree to be contacted by phone or text about this quote request. Messages and calls may be automated. Consent is not a condition of purchase.",
    language: "Preferred language",
    source: "How did you hear about us?",
    notes: "Notes",
    yes: "Yes",
    no: "No",
    lob: {
      auto: "Auto",
      home: "Home",
      flood: "Flood",
      health: "Health",
    } satisfies Record<LineOfBusiness, string>,
    sources: {
      website: "Website",
      phone: "Phone call",
      referral: "Referral",
      "walk-in": "Walk-in",
      social: "Social media",
      other: "Other",
    } satisfies Record<LeadSource, string>,
    languages: {
      en: "English",
      es: "Spanish",
    } satisfies Record<Language, string>,
  },
  errors: {
    required: "This field is required.",
    email: "Enter a valid email address.",
    phone: "Enter a valid 10-digit US phone number.",
    zip: "Enter a 5-digit ZIP code, or ZIP+4.",
    tcpa: "Contact consent is required before this lead can be saved.",
    tooLong: "This field is too long.",
    invalid: "This value is not valid.",
    lineOfBusiness: "Choose a line of business.",
    language: "Choose a preferred language.",
    source: "Choose how the lead found you.",
  },
};

const es: typeof en = {
  labels: {
    firstName: "Nombre",
    lastName: "Apellido",
    email: "Correo electrónico",
    phone: "Teléfono móvil",
    zip: "Código postal",
    lineOfBusiness: "Tipo de seguro",
    tcpa: "Acepto que me contacten por teléfono o mensaje de texto sobre esta solicitud de cotización. Los mensajes y las llamadas pueden ser automáticos. El consentimiento no es una condición para comprar.",
    language: "Idioma de preferencia",
    source: "¿Cómo se enteró de nosotros?",
    notes: "Notas",
    yes: "Sí",
    no: "No",
    lob: {
      auto: "Auto",
      home: "Hogar",
      flood: "Inundación",
      health: "Salud",
    },
    sources: {
      website: "Sitio web",
      phone: "Llamada",
      referral: "Referido",
      "walk-in": "Visita a la oficina",
      social: "Redes sociales",
      other: "Otro",
    },
    languages: {
      en: "Inglés",
      es: "Español",
    },
  },
  errors: {
    required: "Este campo es obligatorio.",
    email: "Escriba un correo electrónico válido.",
    phone: "Escriba un teléfono válido de 10 dígitos en EE. UU.",
    zip: "Escriba un código postal de 5 dígitos, o ZIP+4.",
    tcpa: "Se necesita el consentimiento de contacto antes de guardar este prospecto.",
    tooLong: "Este campo es demasiado largo.",
    invalid: "Este valor no es válido.",
    lineOfBusiness: "Elija un tipo de seguro.",
    language: "Elija un idioma de preferencia.",
    source: "Elija cómo llegó este prospecto.",
  },
};

export const messages = { en, es };

export type ErrorCode = keyof typeof en.errors;
export type MessageTree = typeof en;

export function translate(language: Language, path: string): string {
  const tree = language === "es" ? messages.es : messages.en;
  const value = path.split(".").reduce<unknown>((node, key) => {
    if (!node || typeof node !== "object") return undefined;
    return (node as Record<string, unknown>)[key];
  }, tree);
  return typeof value === "string" ? value : path;
}
