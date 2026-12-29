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
    date: "2026-12-10",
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

describe("changeInAmount Functions (returns difference btw prev and current cycle totlas)", () => {
  let store!: Store<StoreModel>;
  beforeEach(() => {
    store = createStore<StoreModel>(storeObject);
    vi.useFakeTimers();
  });

  afterEach(() => vi.useRealTimers());

  test("for positive change (and currency conv)", () => {
    vi.setSystemTime("2026-12-25T12:00:00Z");
    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().ratesCache.setRateCache(mockRatesCache);

    expect(store.getState().changeInIncome).toBe(100 * 1500);

    store.getActions().settings.setCurrency("USD");
    expect(store.getState().changeInIncome).toBe(100);

    store.getActions().settings.setCurrency("EUR");
    expect(store.getState().changeInIncome).toBe(100 * 0.9);
  });

  test("for negative change (and currency conv)", () => {
    vi.setSystemTime("2026-12-26T12:00:00Z");
    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().ratesCache.setRateCache(mockRatesCache);

    expect(store.getState().changeInExpense).toBe(-43000);

    store.getActions().settings.setCurrency("USD");
    expect(store.getState().changeInExpense).toBe(-30);

    store.getActions().settings.setCurrency("EUR");
    expect(store.getState().changeInExpense).toBe(-26);
  });

  test("for positive changeInBalance (and currency conv)", () => {
    vi.setSystemTime("2026-12-26T12:00:00Z");

    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().ratesCache.setRateCache(mockRatesCache);

    expect(store.getState().changeInBal).toBe(193000);

    store.getActions().settings.setCurrency("USD");
    expect(store.getState().changeInBal).toBe(130);

    store.getActions().settings.setCurrency("EUR");
    expect(store.getState().changeInBal).toBe(116);
  });

  test("for zero change when no transactions", () => {
    vi.setSystemTime("2026-02-26T12:00:00Z");
    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().ratesCache.setRateCache(mockRatesCache);

    expect(store.getState().changeInBal).toBe(0);
    expect(store.getState().changeInExpense).toBe(0);
    expect(store.getState().changeInIncome).toBe(0);
  });

  test("for custom budget cycle filtering", () => {
    vi.setSystemTime("2026-12-26T12:00:00Z");
    store.getActions().settings.setStartDate("2026-11-12");
    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().ratesCache.setRateCache(mockRatesCache);

    expect(store.getState().changeInBal).toBe(-1157000);
    expect(store.getState().changeInExpense).toBe(-193000);
    expect(store.getState().changeInIncome).toBe(-1350000);
  });
});
