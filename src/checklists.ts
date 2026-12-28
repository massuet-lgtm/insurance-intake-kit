import type { LineOfBusiness } from "./schema";

export type BilingualText = {
  en: string;
  es: string;
};

type ChecklistItemBase = {
  id: string;
  /** An agent should have an answer before sending a quote. */
  required: boolean;
  prompt: BilingualText;
  hint?: BilingualText;
};

export type ChecklistItem =
  | (ChecklistItemBase & {
      input: "text" | "number" | "date" | "yes-no";
    })
  | (ChecklistItemBase & {
      input: "select";
      options: readonly { value: string; label: BilingualText }[];
    });

/**
 * Questions an agent usually needs before quoting.
 * These are a starting list, not a carrier application and not legal advice.
 * `yes-no` answers are the values `yes` and `no`.
 */
export const checklists = {
  auto: [
    {
      id: "garagingZip",
      required: true,
      input: "text",
      prompt: {
        en: "ZIP code where the vehicle is garaged",
        es: "Código postal donde se guarda el vehículo",
      },
    },
    {
      id: "vehicleCount",
      required: true,
      input: "number",
      prompt: {
        en: "How many vehicles need coverage?",
        es: "¿Cuántos vehículos necesitan cobertura?",
      },
    },
    {
      id: "driverCount",
      required: true,
      input: "number",
      prompt: {
        en: "How many drivers will be listed?",
        es: "¿Cuántos conductores se van a incluir?",
      },
    },
    {
      id: "incidents",
      required: true,
      input: "yes-no",
      prompt: {
        en: "Any at-fault accidents, traffic tickets, or claims in the last 5 years?",
        es: "¿Hubo accidentes con culpa, multas de tránsito o reclamos en los últimos 5 años?",
      },
      hint: {
        en: "Ask about each driver.",
        es: "Pregunte por cada conductor.",
      },
    },
    {
      id: "currentlyInsured",
      required: true,
      input: "yes-no",
      prompt: {
        en: "Is the vehicle currently insured?",
        es: "¿El vehículo tiene seguro ahora?",
      },
    },
    {
      id: "currentExpiration",
      required: false,
      input: "date",
      prompt: {
        en: "When does the current policy expire?",
        es: "¿Cuándo vence la póliza actual?",
      },
      hint: {
        en: "Leave blank if there is no current policy.",
        es: "Déjelo en blanco si no hay póliza actual.",
      },
    },
    {
      id: "ownership",
      required: true,
      input: "select",
      prompt: {
        en: "How is the vehicle owned?",
        es: "¿El vehículo es propio, financiado o arrendado?",
      },
      options: [
        { value: "own", label: { en: "Owned", es: "En propiedad" } },
        { value: "finance", label: { en: "Financed", es: "Financiado" } },
        { value: "lease", label: { en: "Leased", es: "Arrendado" } },
      ],
    },
    {
      id: "vehicleUse",
      required: true,
      input: "select",
      prompt: {
        en: "What is the main use of the vehicle?",
        es: "¿Cuál es el uso principal del vehículo?",
      },
      options: [
        { value: "commute", label: { en: "Commute", es: "Ida al trabajo" } },
        { value: "pleasure", label: { en: "Pleasure", es: "Uso personal" } },
        { value: "business", label: { en: "Business", es: "Negocio" } },
      ],
    },
    {
      id: "desiredEffectiveDate",
      required: true,
      input: "date",
      prompt: {
        en: "What date should coverage start?",
        es: "¿En qué fecha debe empezar la cobertura?",
      },
    },
  ],
  home: [
    {
      id: "propertyZip",
      required: true,
      input: "text",
      prompt: {
        en: "ZIP code of the property",
        es: "Código postal de la propiedad",
      },
    },
    {
      id: "yearBuilt",
      required: true,
      input: "number",
      prompt: {
        en: "What year was the home built?",
        es: "¿En qué año se construyó la vivienda?",
      },
    },
    {
      id: "construction",
      required: true,
      input: "select",
      prompt: {
        en: "What is the main construction type?",
        es: "¿Cuál es el tipo de construcción principal?",
      },
      options: [
        { value: "frame", label: { en: "Wood frame", es: "Estructura de madera" } },
        { value: "masonry", label: { en: "Masonry", es: "Mampostería" } },
        { value: "other", label: { en: "Other", es: "Otro" } },
      ],
    },
    {
      id: "occupancy",
      required: true,
      input: "select",
      prompt: {
        en: "How is the home occupied?",
        es: "¿Cómo se ocupa la vivienda?",
      },
      options: [
        { value: "owner", label: { en: "Owner-occupied", es: "Habitada por el dueño" } },
        { value: "tenant", label: { en: "Tenant-occupied", es: "Alquilada" } },
        { value: "seasonal", label: { en: "Seasonal", es: "De temporada" } },
        { value: "vacant", label: { en: "Vacant", es: "Desocupada" } },
      ],
    },
    {
      id: "roofYear",
      required: true,
      input: "number",
      prompt: {
        en: "What year was the roof last replaced?",
        es: "¿En qué año se reemplazó el techo por última vez?",
      },
      hint: {
        en: "If they are not sure, write that down and confirm it before you bind coverage.",
        es: "Si no están seguros, anótelo y confírmelo antes de emitir la póliza.",
      },
    },
    {
      id: "claims",
      required: true,
      input: "yes-no",
      prompt: {
        en: "Any homeowners claims in the last 5 years?",
        es: "¿Hubo reclamos del seguro de hogar en los últimos 5 años?",
      },
    },
    {
      id: "currentlyInsured",
      required: true,
      input: "yes-no",
      prompt: {
        en: "Is the home currently insured?",
        es: "¿La vivienda tiene seguro ahora?",
      },
    },
    {
      id: "desiredEffectiveDate",
      required: true,
      input: "date",
      prompt: {
        en: "What date should coverage start?",
        es: "¿En qué fecha debe empezar la cobertura?",
      },
    },
  ],
  flood: [
    {
      id: "propertyZip",
      required: true,
      input: "text",
      prompt: {
        en: "ZIP code of the building",
        es: "Código postal del edificio",
      },
    },
    {
      id: "priorFlood",
      required: true,
      input: "yes-no",
      prompt: {
        en: "Has this property flooded before?",
        es: "¿Esta propiedad se ha inundado antes?",
      },
    },
    {
      id: "occupancy",
      required: true,
      input: "select",
      prompt: {
        en: "How is the building used?",
        es: "¿Cómo se usa el edificio?",
      },
      options: [
        { value: "primary", label: { en: "Primary residence", es: "Residencia principal" } },
        {
          value: "secondary",
          label: { en: "Secondary or seasonal", es: "Secundaria o de temporada" },
        },
        { value: "rental", label: { en: "Rental", es: "De alquiler" } },
      ],
    },
    {
      id: "foundation",
      required: true,
      input: "select",
      prompt: {
        en: "What type of foundation does it have?",
        es: "¿Qué tipo de cimentación tiene?",
      },
      options: [
        { value: "slab", label: { en: "Slab", es: "Losa" } },
        {
          value: "crawlspace",
          label: { en: "Crawl space", es: "Espacio bajo la casa" },
        },
        { value: "basement", label: { en: "Basement", es: "Sótano" } },
        { value: "elevated", label: { en: "Elevated", es: "Elevada" } },
      ],
    },
    {
      id: "yearBuilt",
      required: true,
      input: "number",
      prompt: {
        en: "What year was the building built?",
        es: "¿En qué año se construyó el edificio?",
      },
    },
    {
      id: "stories",
      required: true,
      input: "number",
      prompt: {
        en: "How many floors does it have?",
        es: "¿Cuántos pisos tiene?",
      },
    },
    {
      id: "elevationCertificate",
      required: true,
      input: "yes-no",
      prompt: {
        en: "Is an elevation certificate available?",
        es: "¿Hay un certificado de elevación?",
      },
      hint: {
        en: "This changes the quote. Do not guess the elevation.",
        es: "Esto cambia la cotización. No adivine la elevación.",
      },
    },
    {
      id: "coverageWanted",
      required: true,
      input: "select",
      prompt: {
        en: "What should the quote include?",
        es: "¿Qué debe incluir la cotización?",
      },
      options: [
        { value: "building", label: { en: "Building", es: "Edificio" } },
        { value: "contents", label: { en: "Contents", es: "Contenido" } },
        {
          value: "both",
          label: { en: "Building and contents", es: "Edificio y contenido" },
        },
      ],
    },
    {
      id: "desiredEffectiveDate",
      required: true,
      input: "date",
      prompt: {
        en: "What date should coverage start?",
        es: "¿En qué fecha debe empezar la cobertura?",
      },
    },
  ],
  health: [
    {
      id: "coverageZip",
      required: true,
      input: "text",
      prompt: {
        en: "ZIP code where the household lives",
        es: "Código postal donde vive el hogar",
      },
    },
    {
      id: "householdSize",
      required: true,
      input: "number",
      prompt: {
        en: "How many people need coverage?",
        es: "¿Cuántas personas necesitan cobertura?",
      },
    },
    {
      id: "ages",
      required: true,
      input: "text",
      prompt: {
        en: "Ages of each person to be covered",
        es: "Edades de cada persona que se va a cubrir",
      },
      hint: {
        en: "Ages are enough for this lead. Collect Social Security numbers only in your own secure system.",
        es: "Para este prospecto bastan las edades. Pida el número de Seguro Social solo en su propio sistema seguro.",
      },
    },
    {
      id: "tobacco",
      required: true,
      input: "yes-no",
      prompt: {
        en: "Does anyone to be covered use tobacco?",
        es: "¿Alguna de las personas a cubrir usa tabaco?",
      },
    },
    {
      id: "currentlyCovered",
      required: true,
      input: "yes-no",
      prompt: {
        en: "Does anyone to be covered have health coverage now?",
        es: "¿Alguna de las personas a cubrir tiene seguro de salud ahora?",
      },
    },
    {
      id: "enrollmentWindow",
      required: true,
      input: "select",
      prompt: {
        en: "Is this open enrollment, a special enrollment, or not sure?",
        es: "¿Es inscripción abierta, inscripción especial, o no lo sabe?",
      },
      hint: {
        en: "Special enrollment usually needs a qualifying life event. Confirm that before quoting.",
        es: "La inscripción especial suele requerir un evento de vida que califique. Confírmelo antes de cotizar.",
      },
      options: [
        { value: "open", label: { en: "Open enrollment", es: "Inscripción abierta" } },
        { value: "special", label: { en: "Special enrollment", es: "Inscripción especial" } },
        { value: "unsure", label: { en: "Not sure", es: "No lo sé" } },
      ],
    },
    {
      id: "subsidyInterest",
      required: false,
      input: "yes-no",
      prompt: {
        en: "Do they want to check whether a marketplace subsidy might apply?",
        es: "¿Quieren revisar si podría aplicar un subsidio del mercado de seguros de salud?",
      },
      hint: {
        en: "If yes, collect household income through your own secure process. This kit does not store income.",
        es: "Si la respuesta es sí, pida el ingreso del hogar por su propio proceso seguro. Este kit no guarda ingresos.",
      },
    },
    {
      id: "desiredEffectiveDate",
      required: true,
      input: "date",
      prompt: {
        en: "What date should coverage start?",
        es: "¿En qué fecha debe empezar la cobertura?",
      },
    },
  ],
} satisfies Record<LineOfBusiness, readonly ChecklistItem[]>;

export function getChecklist(line: LineOfBusiness): readonly ChecklistItem[] {
  return checklists[line];
}
