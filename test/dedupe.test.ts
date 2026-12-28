import { describe, expect, it } from "vitest";
import { dedupeKey } from "../src/dedupe";

describe("dedupeKey", () => {
  it("builds the same key from differently formatted contact details", () => {
    const formatted = dedupeKey({
      phone: "(305) 555-0134",
      email: " Maria@Example.com ",
      lineOfBusiness: "auto",
    });
    const plain = dedupeKey({
      phone: "+13055550134",
      email: "maria@example.com",
      lineOfBusiness: "auto",
    });

    expect(formatted).toBe("+13055550134|maria@example.com|auto");
    expect(plain).toBe(formatted);
  });

  it("keeps lines of business separate", () => {
    const auto = dedupeKey({
      phone: "3055550134",
      email: "maria@example.com",
      lineOfBusiness: "auto",
    });
    const home = dedupeKey({
      phone: "3055550134",
      email: "maria@example.com",
      lineOfBusiness: "home",
    });

    expect(auto).not.toBe(home);
    expect(home).toBe("+13055550134|maria@example.com|home");
  });

  it("returns null when phone, email, or line cannot be used", () => {
    expect(
      dedupeKey({ phone: "555-0134", email: "maria@example.com", lineOfBusiness: "auto" }),
    ).toBeNull();
    expect(
      dedupeKey({ phone: "3055550134", email: "not-an-email", lineOfBusiness: "auto" }),
    ).toBeNull();
    expect(
      dedupeKey({ phone: "3055550134", email: "maria@example.com", lineOfBusiness: "life" }),
    ).toBeNull();
    expect(
      dedupeKey({ phone: "3052110134", email: "maria@example.com", lineOfBusiness: "auto" }),
    ).toBeNull();
  });

  it("normalizes Puerto Rico numbers into the same key shape", () => {
    expect(
      dedupeKey({
        phone: "(787) 555-0134",
        email: "Maria@Example.com",
        lineOfBusiness: "home",
      }),
    ).toBe("+17875550134|maria@example.com|home");
  });
});
