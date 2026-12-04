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
      message: "El texto es demasiado largo.",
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
