import { createStore, type Store } from "easy-peasy";
import type { CacheType, Transaction } from "../../../types";
import { storeObject, type StoreModel } from "../../../store";

export const mockRatesCache: CacheType = {
  "2026-11-15": {
    USD: 1,
    NGN: 1500,
    EUR: 0.9,
  },
  "2026-12-10": {
    USD: 1,
    NGN: 1500,
    EUR: 0.9,
  },
  "2026-12-20": {
    USD: 1,
    NGN: 1600,
    EUR: 0.95,
  },
};

export const mockTransactions: Transaction[] = [
  // --- Current cycle (Dec 2026) ---
  {
    id: 1,
    description: "Monthly salary",
    amount: 500,
    rateToUSD: 1,
    date: "2026-12-15",
    type: "income",
    currency: "USD",
    category: "income",
  },
  {
    id: 2,
    description: "Groceries",
    amount: 75000,
    rateToUSD: 1500,
    date: "2026-12-10",
    type: "expense",
    currency: "NGN",
    category: "food",
  },
  {
    id: 3,
    description: "Train ticket",
    amount: 19,
    rateToUSD: 0.95,
    date: "2026-12-20",
    type: "expense",
    currency: "EUR",
    category: "transport",
  },

  // --- Previous cycle (Nov 2026) ---
  {
    id: 4,
    description: "November salary",
    amount: 400,
    rateToUSD: 1,
    date: "2026-11-15",
    type: "income",
    currency: "USD",
    category: "income",
  },
  {
    id: 5,
    description: "November food",
    amount: 150000,
    rateToUSD: 1500,
    date: "2026-11-15",
    type: "expense",
    currency: "NGN",
    category: "food",
  },
];

describe("getPercentExpenseInCycle store computed state func", () => {
  let store!: Store<StoreModel>;
  beforeEach(() => {
    store = createStore<StoreModel>(storeObject);
    vi.useFakeTimers();
  });

  afterEach(() => vi.useRealTimers());

  test("that it returns zero when total expenses are zero", () => {
    vi.setSystemTime("2026-12-26T12:00:00Z");
    store.getActions().settings.setStartDate("2026-12-15");
    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().ratesCache.setRateCache(mockRatesCache);

    expect(store.getState().getPercentExpenseInCycle("entertainment")).toBe(0);
  });

  test("it returns zero for category with no spend in cycle", () => {
    vi.setSystemTime("2026-12-26T12:00:00Z");
    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().ratesCache.setRateCache(mockRatesCache);

    expect(store.getState().getPercentExpenseInCycle("health")).toBe(0);
  });

  test("it calculates accurate percent of total cycle expenses (ignores prev cycle expenses)", () => {
    vi.setSystemTime("2026-12-26T12:00:00Z");
    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().ratesCache.setRateCache(mockRatesCache);

    expect(store.getState().getPercentExpenseInCycle("transport")).toBe(
      (32000 / (32000 + 75000)) * 100,
    );
  });

  test("it updates with currency and start date changes", () => {
    vi.setSystemTime("2026-12-26T12:00:00Z");
    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().ratesCache.setRateCache(mockRatesCache);

    expect(store.getState().getPercentExpenseInCycle("transport")).toBe(
      (32000 / (32000 + 75000)) * 100,
    );

    store.getActions().settings.setCurrency("USD");

    expect(store.getState().getPercentExpenseInCycle("transport")).toBe(
      (19 / 0.95 / (19 / 0.95 + 75000 / 1500)) * 100,
    );

    vi.setSystemTime("2026-12-13T12:00:00Z");
    store.getActions().settings.setStartDate("2026-11-15");

    expect(store.getState().getPercentExpenseInCycle("transport")).toBe(0);
    expect(store.getState().getPercentExpenseInCycle("food")).toBe(100);
  });
});
