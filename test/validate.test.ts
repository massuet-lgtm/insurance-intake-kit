import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { VERSION, validateLead } from "../src/index";

const validInput = {
  contact: {
    firstName: "maría",
    lastName: "de la cruz",
    email: " Maria@Example.com ",
    phone: "(305) 555-0134",
    zip: "331011234",
  },
  lineOfBusiness: "auto",
  consent: { tcpa: true },
  language: "es",
  source: "referral",
  notes: "  Called after seeing a yard sign.  ",
};

describe("validateLead", () => {
  it("normalizes a valid lead and returns a dedupe key", () => {
    const result = validateLead(validInput, "en");

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.lead).toEqual({
      contact: {
        firstName: "María",
        lastName: "de la Cruz",
        email: "maria@example.com",
        phone: "+13055550134",
        zip: "33101-1234",
      },
      lineOfBusiness: "auto",
      consent: { tcpa: true },
      language: "es",
      source: "referral",
      notes: "Called after seeing a yard sign.",
    });
    expect(result.dedupeKey).toBe("+13055550134|maria@example.com|auto");
  });

  it("drops blank notes and ignores unknown fields", () => {
    const result = validateLead({
      ...validInput,
      notes: "   ",
      carrierSecret: "do-not-keep",
      contact: { ...validInput.contact, nickname: "Mari" },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lead.notes).toBeUndefined();
    expect(result.lead).not.toHaveProperty("carrierSecret");
    expect(result.lead.contact).not.toHaveProperty("nickname");
  });

  it("reports field errors in Spanish", () => {
    const result = validateLead(
      {
        contact: {
          firstName: " ",
          lastName: "x".repeat(81),
          email: "not-an-email",
          phone: "555-0134",
          zip: "3310",
        },
        lineOfBusiness: "boat",
        consent: { tcpa: false },
        language: "fr",
        source: "billboard",
        notes: "n".repeat(2001),
      },
      "es",
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;

    const byPath = Object.fromEntries(result.errors.map((error) => [error.path, error]));
    expect(byPath["contact.firstName"]).toMatchObject({
      code: "required",
      message: "Este campo es obligatorio.",
    });
    expect(byPath["contact.lastName"]).toMatchObject({
      code: "tooLong",
      message: "Este campo es demasiado largo.",
    });
    expect(byPath["contact.email"]?.code).toBe("email");
    expect(byPath["contact.phone"]?.code).toBe("phone");
    expect(byPath["contact.zip"]?.code).toBe("zip");
    expect(byPath.lineOfBusiness?.code).toBe("lineOfBusiness");
    expect(byPath["consent.tcpa"]?.code).toBe("tcpa");
    expect(byPath.language?.code).toBe("language");
    expect(byPath.source?.code).toBe("source");
    expect(byPath.notes?.code).toBe("tooLong");
    expect(result.errors.every((error) => error.message.length > 0)).toBe(true);
  });

  it("treats a missing consent object as a TCPA error", () => {
    const result = validateLead({ ...validInput, consent: undefined }, "en");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors).toEqual([
      {
        path: "consent",
        code: "tcpa",
        message: "Contact consent is required before this lead can be saved.",
      },
    ]);
  });

  it("rejects a non-object payload", () => {
    const result = validateLead(null, "en");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]?.code).toBe("invalid");
  });

  it("uses English messages when the language argument is omitted", () => {
    const result = validateLead({ ...validInput, consent: { tcpa: false } });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]?.message).toBe(
      "Contact consent is required before this lead can be saved.",
    );
  });

  it("keeps optional TCPA timestamp and consent text", () => {
    const result = validateLead({
      ...validInput,
      consent: {
        tcpa: true,
        recordedAt: "2026-12-23T21:00:00.000Z",
        text: "  I agree to be contacted.  ",
      },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lead.consent).toEqual({
      tcpa: true,
      recordedAt: "2026-12-23T21:00:00.000Z",
      text: "I agree to be contacted.",
    });
  });

  it("rejects an invalid consent timestamp and a non-true TCPA flag", () => {
    const badTime = validateLead({
      ...validInput,
      consent: { tcpa: true, recordedAt: "yesterday" },
    });
    expect(badTime.ok).toBe(false);
    if (badTime.ok) return;
    expect(badTime.errors[0]).toMatchObject({ path: "consent.recordedAt", code: "invalid" });

    for (const tcpa of [false, "true", 1, null]) {
      const result = validateLead({ ...validInput, consent: { tcpa } });
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.errors.some((error) => error.code === "tcpa")).toBe(true);
    }
  });

  it("folds enum case and surrounding space", () => {
    const result = validateLead({
      ...validInput,
      lineOfBusiness: " Auto ",
      language: "ES",
      source: "Referral",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lead.lineOfBusiness).toBe("auto");
    expect(result.lead.language).toBe("es");
    expect(result.lead.source).toBe("referral");
  });

  it("accepts Puerto Rico phones and ZIP codes with a leading zero", () => {
    const result = validateLead({
      ...validInput,
      contact: { ...validInput.contact, phone: "(787) 555-0134", zip: "00901" },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lead.contact.phone).toBe("+17875550134");
    expect(result.lead.contact.zip).toBe("00901");
  });

  it("rejects names with control characters, markup, or no letters", () => {
    for (const firstName of ["María\u0000", "María\u200B", "<script>", "---", "123", "'''"]) {
      const result = validateLead({
        ...validInput,
        contact: { ...validInput.contact, firstName },
      });
      expect(result.ok, firstName).toBe(false);
      if (result.ok) return;
      expect(result.errors[0]?.path).toBe("contact.firstName");
    }
  });

  it("rejects notes with a null byte and oversized notes", () => {
    const poisoned = validateLead({ ...validInput, notes: "hello\u0000world" });
    expect(poisoned.ok).toBe(false);
    if (poisoned.ok) return;
    expect(poisoned.errors[0]).toMatchObject({ path: "notes", code: "invalid" });

    const oversized = validateLead({ ...validInput, notes: "n".repeat(2001) });
    expect(oversized.ok).toBe(false);
    if (oversized.ok) return;
    expect(oversized.errors[0]).toMatchObject({ path: "notes", code: "tooLong" });
  });

  it("strips unknown keys, including prototype-shaped payloads", () => {
    const input = JSON.parse(
      '{"contact":{"firstName":"Ana","lastName":"Cruz","email":"maria@example.com","phone":"3055550134","zip":"33101","__proto__":{"polluted":true}},"lineOfBusiness":"auto","consent":{"tcpa":true},"language":"en","source":"website","__proto__":{"polluted":true}}',
    ) as unknown;
    const result = validateLead(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lead).not.toHaveProperty("polluted");
    expect(Object.prototype).not.toHaveProperty("polluted");
  });

  it("reports empty contact fields as required in both languages", () => {
    const empty = {
      ...validInput,
      contact: { firstName: "", lastName: " ", email: "", phone: "", zip: "" },
    };
    const english = validateLead(empty, "en");
    const spanish = validateLead(empty, "es");
    expect(english.ok).toBe(false);
    expect(spanish.ok).toBe(false);
    if (english.ok || spanish.ok) return;
    expect(english.errors.every((error) => error.code === "required")).toBe(true);
    expect(spanish.errors.map((error) => error.message)).toEqual(
      english.errors.map(() => "Este campo es obligatorio."),
    );
  });

  it("uses Spanish messages when the language argument is ES", () => {
    const result = validateLead({ ...validInput, consent: { tcpa: false } }, "ES" as "es");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]?.message).toBe(
      "Se necesita el consentimiento de contacto antes de guardar este prospecto.",
    );
  });
});

describe("VERSION", () => {
  it("matches package.json", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
      version: string;
    };
    expect(VERSION).toBe(pkg.version);
    expect(VERSION).toBe("0.1.0");
  });
});
