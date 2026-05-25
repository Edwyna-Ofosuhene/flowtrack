import { test, expect } from "@playwright/test";
import {
  BASE_COST,
  RETAIL_PRICE,
  PICKUP_PRICE,
  PAYOUT_RATE,
  REORDER_THRESHOLD,
  HIGH_RISK_DAYS,
  MEDIUM_RISK_DAYS,
  priceFor,
  hallName,
  formatRoom,
  formatCedi,
  daysSince,
  riskLevel,
  initials,
} from "../../src/lib/constants";
import type { Hall } from "../../src/lib/types";

// Mock halls for testing
const mockHalls: Hall[] = [
  {
    id: "hall7",
    user_id: "test",
    name: "Hall 7",
    code: "7",
    floors: 6,
    rooms_per_floor: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: "africa",
    user_id: "test",
    name: "Africa Hall",
    code: "AH",
    floors: 3,
    rooms_per_floor: 12,
    created_at: new Date().toISOString(),
  },
];

// ── Constants values ──────────────────────────────────────────────────

test.describe("Business constants", () => {
  test("pricing constants match PRD", () => {
    expect(BASE_COST).toBe(7);
    expect(RETAIL_PRICE).toBe(13);
    expect(PICKUP_PRICE).toBe(11);
    expect(PAYOUT_RATE).toBe(2);
  });

  test("operational constants match PRD", () => {
    expect(REORDER_THRESHOLD).toBe(10);
    expect(HIGH_RISK_DAYS).toBe(7);
    expect(MEDIUM_RISK_DAYS).toBe(4);
  });
});

// ── priceFor() ────────────────────────────────────────────────────────

test.describe("priceFor()", () => {
  test("returns PICKUP_PRICE for room pickup delivery", () => {
    expect(priceFor("room")).toBe(PICKUP_PRICE);
  });

  test("returns RETAIL_PRICE for any other delivery method", () => {
    expect(priceFor("crew")).toBe(RETAIL_PRICE);
    expect(priceFor("self")).toBe(RETAIL_PRICE);
    expect(priceFor("")).toBe(RETAIL_PRICE);
  });
});

// ── hallName() ────────────────────────────────────────────────────────

test.describe("hallName()", () => {
  test("returns correct names for each hall", () => {
    expect(hallName("hall7", mockHalls)).toBe("Hall 7");
    expect(hallName("africa", mockHalls)).toBe("Africa Hall");
  });

  test("returns id as fallback for unknown hall", () => {
    expect(hallName("unknown", mockHalls)).toBe("unknown");
  });
});

// ── formatRoom() ──────────────────────────────────────────────────────

test.describe("formatRoom()", () => {
  test("formats Hall 7 rooms correctly", () => {
    expect(formatRoom("hall7", 1, "16O", mockHalls)).toBe("7-1-16O");
    expect(formatRoom("hall7", 2, "30M", mockHalls)).toBe("7-2-30M");
  });

  test("formats Africa Hall rooms correctly", () => {
    expect(formatRoom("africa", 1, "1", mockHalls)).toBe("AH-1-1");
    expect(formatRoom("africa", 3, "12", mockHalls)).toBe("AH-3-12");
  });

  test("returns fallback for unknown hall", () => {
    expect(formatRoom("unknown", 1, "5", mockHalls)).toBe("1-5");
  });
});

// ── formatCedi() ──────────────────────────────────────────────────────

test.describe("formatCedi()", () => {
  test("formats whole numbers with two decimals", () => {
    const result = formatCedi(13);
    expect(result).toContain("GHS");
    expect(result).toContain("13");
    expect(result).toMatch(/13\.00/);
  });

  test("formats decimal numbers correctly", () => {
    const result = formatCedi(7.5);
    expect(result).toContain("GHS");
    expect(result).toMatch(/7\.50/);
  });

  test("formats zero", () => {
    const result = formatCedi(0);
    expect(result).toContain("GHS");
    expect(result).toMatch(/0\.00/);
  });

  test("formats large numbers", () => {
    const result = formatCedi(1500);
    expect(result).toContain("GHS");
    expect(result).toContain("1");
    expect(result).toContain("500");
  });
});

// ── daysSince() ───────────────────────────────────────────────────────

test.describe("daysSince()", () => {
  test("returns 0 for today", () => {
    const now = new Date().toISOString();
    expect(daysSince(now)).toBe(0);
  });

  test("returns correct days for past dates", () => {
    const threeDaysAgo = new Date(
      Date.now() - 3 * 24 * 60 * 60 * 1000
    ).toISOString();
    expect(daysSince(threeDaysAgo)).toBe(3);
  });

  test("returns 0 for future dates (clamped)", () => {
    const tomorrow = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    ).toISOString();
    expect(daysSince(tomorrow)).toBe(0);
  });

  test("returns correct days for 7+ days ago", () => {
    const tenDaysAgo = new Date(
      Date.now() - 10 * 24 * 60 * 60 * 1000
    ).toISOString();
    expect(daysSince(tenDaysAgo)).toBe(10);
  });
});

// ── riskLevel() ───────────────────────────────────────────────────────

test.describe("riskLevel()", () => {
  test("returns 'high' for 7+ days since last sale", () => {
    const eightDaysAgo = new Date(
      Date.now() - 8 * 24 * 60 * 60 * 1000
    ).toISOString();
    expect(riskLevel(eightDaysAgo)).toBe("high");
  });

  test("returns 'high' for exactly 7 days", () => {
    const sevenDaysAgo = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000
    ).toISOString();
    expect(riskLevel(sevenDaysAgo)).toBe("high");
  });

  test("returns 'medium' for 4-6 days", () => {
    const fiveDaysAgo = new Date(
      Date.now() - 5 * 24 * 60 * 60 * 1000
    ).toISOString();
    expect(riskLevel(fiveDaysAgo)).toBe("medium");
  });

  test("returns 'medium' for exactly 4 days", () => {
    const fourDaysAgo = new Date(
      Date.now() - 4 * 24 * 60 * 60 * 1000
    ).toISOString();
    expect(riskLevel(fourDaysAgo)).toBe("medium");
  });

  test("returns 'low' for 0-3 days", () => {
    const twoDaysAgo = new Date(
      Date.now() - 2 * 24 * 60 * 60 * 1000
    ).toISOString();
    expect(riskLevel(twoDaysAgo)).toBe("low");
  });

  test("returns 'low' for today", () => {
    const now = new Date().toISOString();
    expect(riskLevel(now)).toBe("low");
  });
});

// ── initials() ────────────────────────────────────────────────────────

test.describe("initials()", () => {
  test("returns two-letter initials for two-word name", () => {
    expect(initials("Edwyna Ofosuhene")).toBe("EO");
  });

  test("returns single initial for single name", () => {
    expect(initials("Kofi")).toBe("K");
  });

  test("caps at two initials for multi-word names", () => {
    expect(initials("Kwame Asante Boateng")).toBe("KA");
  });

  test("handles lowercase input", () => {
    expect(initials("ama mensah")).toBe("AM");
  });

  test("handles extra whitespace", () => {
    expect(initials("  Yaa   Asantewaa  ")).toBe("YA");
  });
});
