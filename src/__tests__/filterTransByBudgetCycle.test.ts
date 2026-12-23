import filterTransByBudgetCycle from "../utils/filterTransByBudgetCycle";
import type { Transaction } from "../types";
import { isThisMonth } from "date-fns";
import { trackOrSetValue } from "@testing-library/user-event/dist/cjs/document/trackValue.js";

export const mockTransactions: Transaction[] = [
  // Before Dec 30 boundary (inside Nov 30 - Dec 30 cycle when today < Dec 30)
  {
    id: 1,
    description: "Grocery run on start date",
    amount: 50,
    rateToUSD: 1,
    date: "2026-11-30",
    type: "expense",
    currency: "USD",
    category: "food",
  },
  // Mid-cycle expense in NGN
  {
    id: 2,
    description: "Bus fare mid December",
    amount: 15000,
    rateToUSD: 1500,
    date: "2026-12-15",
    type: "expense",
    currency: "NGN",
    category: "transport",
  },
  // Mid-cycle income in EUR
  {
    id: 3,
    description: "Freelance payout",
    amount: 200,
    rateToUSD: 0.92,
    date: "2026-12-22",
    type: "income",
    currency: "EUR",
    category: "income",
    note: "Client invoice #104",
  },
  // Exact Dec 30 boundary (hits < cycleEnd when cycleEnd is 2026-12-30)
  {
    id: 4,
    description: "Transaction on Dec 30 boundary",
    amount: 75,
    rateToUSD: 1,
    date: "2026-12-30",
    type: "expense",
    currency: "USD",
    category: "shopping",
  },
  // Dec 31st transaction (outside Nov 30 - Dec 30; inside Dec 30 - Jan 30 once rolled)
  {
    id: 5,
    description: "New Year eve dinner",
    amount: 120,
    rateToUSD: 1,
    date: "2026-12-31",
    type: "expense",
    currency: "USD",
    category: "entertainment",
  },
  // January next-year transaction (tests year rollover & year-scoped totals)
  {
    id: 6,
    description: "January health checkup",
    amount: 90,
    rateToUSD: 1,
    date: "2027-01-05",
    type: "expense",
    currency: "USD",
    category: "health",
  },
  // Prior-year / previous-cycle transaction (tests prev cycle & year filtering)
  {
    id: 7,
    description: "November bills",
    amount: 110,
    rateToUSD: 1,
    date: "2026-11-10",
    type: "expense",
    currency: "USD",
    category: "bills",
  },
  {
    id: 8,
    description: "Prior year December bonus",
    amount: 500,
    rateToUSD: 1,
    date: "2025-12-20",
    type: "income",
    currency: "USD",
    category: "income",
  },
];

describe("filterTransByBudgetCycle utils func", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });
  it("should return trans occuring this month when no start date", () => {
    const filteredTransactions = filterTransByBudgetCycle(mockTransactions, "");
    filteredTransactions.forEach((tran) => {
      expect(isThisMonth(tran.date)).toBe(true);
    });

    const otherTrans = mockTransactions.filter(
      (tran) => !filteredTransactions.includes(tran),
    );

    otherTrans.forEach((tran) => {
      expect(isThisMonth(tran.date)).toBe(false);
    });
  });

  it("should include trans that happened on start of cycle", () => {
    const filteredTrans = filterTransByBudgetCycle(
      mockTransactions,
      "2026-11-30",
    );

    expect(
      filteredTrans.find((tran) => tran.date === "2026-11-30"),
    ).toBeDefined();
  });

  it("should not include trans that happened at the end of cycle", () => {
    const filteredTrans = filterTransByBudgetCycle(
      mockTransactions,
      "2026-11-30",
    );

    expect(
      filteredTrans.find((tran) => tran.date === "2026-12-30"),
    ).not.toBeDefined();
  });

  it("should correctly filterTrans with custom date (including rolling forward)", () => {
    vi.setSystemTime("2026-12-23T12:00:00Z");
    const filteredTrans = filterTransByBudgetCycle(
      mockTransactions,
      "2026-12-20",
    );
    const startDate = new Date("2026-12-20");
    const endDate = new Date("2027-01-20");

    const isDateInCycle = (date: string) =>
      new Date(date) >= startDate && new Date(date) < endDate;

    filteredTrans.forEach((tran) =>
      expect(isDateInCycle(tran.date)).toBe(true),
    );

    const remainingTrans = mockTransactions.filter(
      (tran) => filteredTrans.includes(tran) === false,
    );

    remainingTrans.forEach((tran) =>
      expect(isDateInCycle(tran.date)).toBe(false),
    );
  });

  it("should return an empty array when no transactions matches date range", () => {
    vi.setSystemTime("2024-08-13T12:00:00Z");
    const filteredTrans = filterTransByBudgetCycle(
      mockTransactions,
      "2024-08-20",
    );

    expect(filteredTrans).toEqual([]);
  });

  it("should return a new array that does not mutate the original", () => {
    vi.setSystemTime("2026-12-22T12:00:00Z");
    const transaction: Transaction[] = [
      {
        id: 4,
        description: "Transaction on Dec 30 boundary",
        amount: 75,
        rateToUSD: 1,
        date: "2026-12-22",
        type: "expense",
        currency: "USD",
        category: "shopping",
      },
      {
        id: 8,
        description: "Prior year December bonus",
        amount: 500,
        rateToUSD: 1,
        date: "2026-12-20",
        type: "income",
        currency: "USD",
        category: "income",
      },
    ];

    const filteredTrans = filterTransByBudgetCycle(transaction, "2026-11-28");

    expect(filteredTrans).toEqual(transaction);
    expect(filteredTrans).not.toBe(transaction);
  });
});
