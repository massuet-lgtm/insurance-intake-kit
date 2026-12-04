import { describe, expect, it } from "vitest";
import {
  normalizeEmail,
  normalizePersonName,
  normalizeUsPhone,
  normalizeUsZip,
} from "../src/normalize";

describe("normalizeUsPhone", () => {
  it("turns common US formats into E.164", () => {
    expect(normalizeUsPhone("(305) 555-0134")).toBe("+13055550134");
    expect(normalizeUsPhone("305-555-0134")).toBe("+13055550134");
    expect(normalizeUsPhone("305.555.0134")).toBe("+13055550134");
    expect(normalizeUsPhone("3055550134")).toBe("+13055550134");
    expect(normalizeUsPhone("1-305-555-0134")).toBe("+13055550134");
    expect(normalizeUsPhone("+1 305 555 0134")).toBe("+13055550134");
    expect(normalizeUsPhone("  +13055550134  ")).toBe("+13055550134");
  });

  it("rejects numbers that are not a 10-digit US number", () => {
    expect(normalizeUsPhone("")).toBeNull();
    expect(normalizeUsPhone("555-0134")).toBeNull();
    expect(normalizeUsPhone("+44 20 7946 0958")).toBeNull();
    expect(normalizeUsPhone("03055550134")).toBeNull();
    expect(normalizeUsPhone("3050550134")).toBeNull();
    expect(normalizeUsPhone("(305) 555-0134 x12")).toBeNull();
    expect(normalizeUsPhone("305-555-0134 ext 9")).toBeNull();
    expect(normalizeUsPhone("9115550134")).toBeNull();
    expect(normalizeUsPhone("2115550134")).toBeNull();
  });
});

describe("normalizeEmail", () => {
  it("trims and lowercases a usable address", () => {
    expect(normalizeEmail("  Maria@Example.com ")).toBe("maria@example.com");
  });

  it("rejects addresses that cannot be a dedupe key", () => {
    expect(normalizeEmail("")).toBeNull();
    expect(normalizeEmail("not-an-email")).toBeNull();
    expect(normalizeEmail("a@b.c")).toBeNull();
    expect(normalizeEmail("maria@example.com|auto")).toBeNull();
    expect(normalizeEmail(`${"a".repeat(250)}@example.com`)).toBeNull();
  });
});

describe("normalizeUsZip", () => {
  it("canonicalizes 5-digit and ZIP+4 values", () => {
    expect(normalizeUsZip("33101")).toBe("33101");
    expect(normalizeUsZip(" 33101 ")).toBe("33101");
    expect(normalizeUsZip("33101-1234")).toBe("33101-1234");
    expect(normalizeUsZip("331011234")).toBe("33101-1234");
  });

  it("rejects incomplete or non-numeric ZIP codes", () => {
    expect(normalizeUsZip("3310")).toBeNull();
    expect(normalizeUsZip("33101-123")).toBeNull();
    expect(normalizeUsZip("ABCDE")).toBeNull();
    expect(normalizeUsZip("")).toBeNull();
  });
});

describe("normalizePersonName", () => {
  it("title-cases names and keeps particles lowercase", () => {
    expect(normalizePersonName("maría")).toBe("María");
    expect(normalizePersonName("JOSÉ")).toBe("José");
    expect(normalizePersonName("  ana   maría  ")).toBe("Ana María");
    expect(normalizePersonName("DE LA CRUZ")).toBe("de la Cruz");
    expect(normalizePersonName("van der waals")).toBe("van der Waals");
    expect(normalizePersonName("o'brien")).toBe("O'Brien");
    expect(normalizePersonName("mary-jane")).toBe("Mary-Jane");
    expect(normalizePersonName("ñoño")).toBe("Ñoño");
  });

  it("title-cases a particle when it is the whole name", () => {
    expect(normalizePersonName("de")).toBe("De");
    expect(normalizePersonName("   ")).toBe("");
  });

  it("does not special-case Mc or Mac prefixes", () => {
    expect(normalizePersonName("mcdonald")).toBe("Mcdonald");
  });
});
