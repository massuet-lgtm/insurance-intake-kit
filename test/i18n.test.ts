import { describe, expect, it } from "vitest";
import { LANGUAGES, LEAD_SOURCES, LINES_OF_BUSINESS } from "../src/schema";
import { messages, translate } from "../src/i18n";

function leafKeys(value: unknown, prefix = ""): string[] {
  if (typeof value === "string") return [prefix];
  if (!value || typeof value !== "object" || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([key, child]) => {
    const next = prefix ? `${prefix}.${key}` : key;
    return leafKeys(child, next);
  });
}

function read(value: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((node, key) => {
    if (!node || typeof node !== "object") return undefined;
    return (node as Record<string, unknown>)[key];
  }, value);
}

describe("messages", () => {
  it("gives every English key a Spanish twin", () => {
    const english = leafKeys(messages.en).sort();
    const spanish = leafKeys(messages.es).sort();

    expect(english.length).toBeGreaterThan(0);
    expect(spanish).toEqual(english);

    for (const key of english) {
      const en = read(messages.en, key);
      const es = read(messages.es, key);
      expect(typeof en).toBe("string");
      expect(typeof es).toBe("string");
      expect((en as string).trim().length).toBeGreaterThan(0);
      expect((es as string).trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every line, source, and language option", () => {
    for (const language of LANGUAGES) {
      for (const line of LINES_OF_BUSINESS) {
        expect(messages[language].labels.lob[line].length).toBeGreaterThan(0);
      }
      for (const source of LEAD_SOURCES) {
        expect(messages[language].labels.sources[source].length).toBeGreaterThan(0);
      }
      for (const option of LANGUAGES) {
        expect(messages[language].labels.languages[option].length).toBeGreaterThan(0);
      }
    }
  });

  it("reads a dotted path and falls back to English", () => {
    expect(translate("es", "errors.phone")).toBe(messages.es.errors.phone);
    expect(translate("en", "labels.lob.flood")).toBe("Flood");
    expect(translate("en", "labels.missing")).toBe("labels.missing");
    expect(translate("en", "__proto__")).toBe("__proto__");
    expect(translate("en", "constructor")).toBe("constructor");
  });

  it("keeps English and Spanish error sentences distinct", () => {
    for (const key of Object.keys(messages.en.errors) as Array<keyof typeof messages.en.errors>) {
      expect(messages.en.errors[key]).not.toBe(messages.es.errors[key]);
    }
  });
});
