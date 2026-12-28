import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import vm from "node:vm";

const dist = new URL("../dist/", import.meta.url);
const hasDist =
  existsSync(new URL("index.js", dist)) &&
  existsSync(new URL("index.cjs", dist)) &&
  existsSync(new URL("index.d.ts", dist)) &&
  existsSync(new URL("browser.global.js", dist));

const sample = {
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
};

describe.skipIf(!hasDist)("built bundles", () => {
  it("loads ESM and CommonJS and validates a sample lead", async () => {
    const esm = (await import(new URL("index.js", dist).href)) as {
      validateLead: (input: unknown) => { ok: boolean; dedupeKey?: string };
      VERSION: string;
    };
    const require = createRequire(import.meta.url);
    const cjs = require(new URL("index.cjs", dist).pathname) as {
      validateLead: (input: unknown) => { ok: boolean; dedupeKey?: string };
      VERSION: string;
    };

    const esmResult = esm.validateLead(sample);
    const cjsResult = cjs.validateLead(sample);
    expect(esmResult.ok).toBe(true);
    expect(cjsResult.ok).toBe(true);
    expect(esmResult.dedupeKey).toBe("+13055550134|maria@example.com|auto");
    expect(cjsResult.dedupeKey).toBe(esmResult.dedupeKey);
    expect(esm.VERSION).toBe(cjs.VERSION);
  });

  it("exposes the browser global used by the HTML demo", () => {
    const source = readFileSync(new URL("browser.global.js", dist), "utf8");
    const context: {
      window: Record<string, unknown>;
      InsuranceIntakeKit?: unknown;
      globalThis?: unknown;
      self?: unknown;
    } = { window: {} };
    context.globalThis = context;
    context.self = context;
    vm.createContext(context);
    vm.runInContext(source, context);
    const kit = (context.window.InsuranceIntakeKit ?? context.InsuranceIntakeKit) as {
      validateLead: (input: unknown, language?: string) => { ok: boolean; dedupeKey?: string };
      getChecklist: (line: string) => unknown[];
      translate: (language: string, path: string) => string;
    };

    expect(kit).toBeTruthy();
    const result = kit.validateLead(sample, "es");
    expect(result.ok).toBe(true);
    expect(result.dedupeKey).toBe("+13055550134|maria@example.com|auto");
    expect(kit.getChecklist("auto").length).toBeGreaterThan(0);
    expect(kit.translate("es", "errors.phone")).toContain("teléfono");
  });
});
