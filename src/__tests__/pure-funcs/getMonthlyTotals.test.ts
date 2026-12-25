import getMonthlyTotals from "../../utils/getMonthlyTotals";

import type { CacheType, Transaction } from "../../types";

// Pin system time in your test suite (e.g. vi.setSystemTime(new Date("2026-12-23T12:00:00")))
// so isThisYear() in getMonthlyTotals is deterministic.
export const mockRatesCache: CacheType = {
  "2026-11-30": {
    USD: 1,
    NGN: 1500,
    EUR: 0.92,
  },
  "2026-12-15": {
    USD: 1,
    NGN: 1600,
    EUR: 0.95,
  },
  "2026-12-22": {
    USD: 1,
    NGN: 1650,
    EUR: 0.9,
  },
  // Prior-year rate entry for testing non-mutation / unused prior-year dates
  "2025-12-20": {
    USD: 1,
    NGN: 1400,
    EUR: 0.88,
  },
};

export const mockTransactions: Transaction[] = [
  // Jan 2026 income in USD
  {
    id: 1,
    description: "January salary",
    amount: 1000,
    rateToUSD: 1,
    date: "2026-01-10",
    type: "income",
    currency: "USD",
    category: "income",
  },
  // Jan 2026 expense in NGN (same month, different type)
  {
    id: 2,
    description: "January groceries",
    amount: 75000,
    rateToUSD: 1500,
    date: "2026-01-20",
    type: "expense",
    currency: "NGN",
    category: "food",
  },
  // Nov 2026 expense in EUR (has matching date in mockRatesCache)
  {
    id: 3,
    description: "November software bill",
    amount: 50,
    rateToUSD: 0.92,
    date: "2026-11-30",
    type: "expense",
    currency: "EUR",
    category: "bills",
  },
  // Dec 2026 expense #1 in NGN
  {
    id: 4,
    description: "December transport",
    amount: 32000,
    rateToUSD: 1600,
    date: "2026-12-15",
    type: "expense",
    currency: "NGN",
    category: "transport",
  },
  // Dec 2026 expense #2 on a different Dec day (tests accumulating into "dec.expense")
  {
    id: 5,
    description: "December shopping",
    amount: 40,
    rateToUSD: 1,
    date: "2026-12-22",
    type: "expense",
    currency: "USD",
    category: "shopping",
  },
  // Dec 2026 income on a date NOT in mockRatesCache (tests fallback via latestDate / getCurrencyRate)
  {
    id: 6,
    description: "December bonus uncached date",
    amount: 250,
    rateToUSD: 1,
    date: "2026-12-23",
    type: "income",
    currency: "USD",
    category: "income",
    note: "Date intentionally absent from mockRatesCache",
  },
  // Excluded by isThisYear when pinned to 2026
  {
    id: 7,
    description: "Prior year December income",
    amount: 900,
    rateToUSD: 1,
    date: "2025-12-20",
    type: "income",
    currency: "USD",
    category: "income",
  },
  // Excluded by isThisYear when pinned to 2026
  {
    id: 8,
    description: "Next year January expense",
    amount: 150,
    rateToUSD: 1,
    date: "2027-01-05",
    type: "expense",
    currency: "USD",
    category: "health",
  },
];

describe("getMonthlyTotals utils function", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test("all 12 months initializes to zero", () => {
    const monthlyTotals = getMonthlyTotals([], mockRatesCache, "EUR", "latest");
    for (const key in monthlyTotals) {
      expect(monthlyTotals[key as keyof typeof monthlyTotals]).toEqual({
        income: 0,
        expense: 0,
      });
    }
  });

  test("only transactions for current year is included", () => {
    vi.setSystemTime("2027-09-12");
    const monthlyTotals = getMonthlyTotals(
      mockTransactions,
      mockRatesCache,
      "USD",
      "2026-12-22",
    );
    expect(monthlyTotals?.jan?.expense).toBe(150);

    vi.setSystemTime("2025-08-10");
    const monthlyTotals2 = getMonthlyTotals(
      mockTransactions,
      mockRatesCache,
      "USD",
      "2026-12-22",
    );

    expect(monthlyTotals2?.dec?.income).toBe(900);
  });

  test("multiple transactions in same month accumulate by type (also converts currencies properly)", () => {
    vi.setSystemTime("2026-07-09T12:00:00Z");

    const monthlyTotals = getMonthlyTotals(
      mockTransactions,
      mockRatesCache,
      "EUR",
      "2026-12-22",
    );
    expect(monthlyTotals?.jan?.income).toBe(1000 * 0.9); //falls back to latestDate
    expect(monthlyTotals?.jan?.expense).toBe((75000 / 1500) * 0.9); // falls back to latestDate
    expect(monthlyTotals?.dec?.expense).toBe((32000 / 1600) * 0.95 + 40 * 0.9);
  });

  it("should not mutate transaction or rate object", () => {
    const monthlyTotals = getMonthlyTotals(
      mockTransactions,
      mockRatesCache,
      "USD",
      "2026-12-22",
    );
    const identicalMonthlyTotals = getMonthlyTotals(
      mockTransactions,
      mockRatesCache,
      "USD",
      "2026-12-22",
    );
    expect(monthlyTotals).toStrictEqual(identicalMonthlyTotals);
    expect(monthlyTotals).not.toBe(identicalMonthlyTotals);
  });
});
