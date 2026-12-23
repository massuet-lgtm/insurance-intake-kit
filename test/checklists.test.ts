import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getChecklist } from "../src/checklists";
import { LINES_OF_BUSINESS, type LineOfBusiness } from "../src/schema";

const INPUTS = new Set(["text", "number", "date", "yes-no", "select"]);

function assertBilingual(text: { en: string; es: string }, label: string): void {
  expect(text.en.trim().length, `${label} en`).toBeGreaterThan(0);
  expect(text.es.trim().length, `${label} es`).toBeGreaterThan(0);
}

describe("checklists", () => {
  it("has a bilingual list for every line of business", () => {
    const seenLines = new Set<LineOfBusiness>();

    for (const line of LINES_OF_BUSINESS) {
      const items = getChecklist(line);
      expect(items.length).toBeGreaterThan(0);
      seenLines.add(line);

      const ids = new Set<string>();
      for (const item of items) {
        expect(ids.has(item.id), `${line}.${item.id} duplicate`).toBe(false);
        ids.add(item.id);
        expect(INPUTS.has(item.input)).toBe(true);
        assertBilingual(item.prompt, `${line}.${item.id}.prompt`);
        if (item.hint) assertBilingual(item.hint, `${line}.${item.id}.hint`);

        if (item.input === "select") {
          expect(item.options.length).toBeGreaterThan(1);
          const values = new Set<string>();
          for (const option of item.options) {
            expect(values.has(option.value)).toBe(false);
            values.add(option.value);
            assertBilingual(option.label, `${line}.${item.id}.${option.value}`);
          }
        }
      }
    }

    expect([...seenLines].sort()).toEqual([...LINES_OF_BUSINESS].sort());
  });

  it("is what the HTML demo renders", () => {
    const html = readFileSync(new URL("../examples/demo.html", import.meta.url), "utf8");
    expect(html).toContain("../dist/browser.global.js");
    expect(html).toContain("validateLead");
    expect(html).toContain("getChecklist");
    expect(html).toContain("messages");
    expect(html).toContain("textContent");
    expect(html).not.toContain("innerHTML");
    expect(html).not.toContain("http://");
    expect(html).not.toContain("https://");
    expect(html).not.toContain("eval(");
  });
});
