import { createStore, type Store } from "easy-peasy";
import type { Transaction } from "../../../types";
import { storeObject, type StoreModel } from "../../../store";

export const mockTransactions: Transaction[] = [
  // Current cycle (e.g., Dec 2026 when startDate is "" or Dec 1 / Dec 20 boundary)
  {
    id: 1,
    description: "Supermarket groceries",
    amount: 30000,
    rateToUSD: 1500,
    date: "2026-12-10",
    type: "expense",
    currency: "NGN",
    category: "food",
  },
  {
    id: 2,
    description: "Lunch spot",
    amount: 25.555,
    rateToUSD: 1,
    date: "2026-12-18",
    type: "expense",
    currency: "USD",
    category: "food",
  },
  // Same category ("food") but "income" type (tests type filtering)
  {
    id: 3,
    description: "Food stipend reimbursement",
    amount: 100,
    rateToUSD: 1,
    date: "2026-12-15",
    type: "income",
    currency: "USD",
    category: "food",
  },
  // Different category ("transport") in the same cycle
  {
    id: 4,
    description: "Ride share",
    amount: 40,
    rateToUSD: 0.92,
    date: "2026-12-20",
    type: "expense",
    currency: "EUR",
    category: "transport",
  },
  // Outside current cycle (e.g., previous month / previous cycle)
  {
    id: 5,
    description: "November groceries",
    amount: 45000,
    rateToUSD: 1500,
    date: "2026-11-12",
    type: "expense",
    currency: "NGN",
    category: "food",
  },
  // Another year/month outside current cycle
  {
    id: 6,
    description: "January health check",
    amount: 120,
    rateToUSD: 1,
    date: "2027-01-05",
    type: "expense",
    currency: "USD",
    category: "health",
  },
];

export const mockRatesCache = {
  latestDate: "2026-12-20",
  cache: {
    "2026-11-12": {
      USD: 1,
      NGN: 1490,
      EUR: 0.9,
    },
    "2026-12-10": {
      USD: 1,
      NGN: 1520,
      EUR: 0.91,
    },
    "2026-12-15": {
      USD: 1,
      NGN: 1540,
      EUR: 0.92,
    },
    "2026-12-18": {
      USD: 1,
      NGN: 1550,
      EUR: 0.92,
    },
    "2026-12-20": {
      USD: 1,
      NGN: 1560,
      EUR: 0.93,
    },
    // Intentionally omits "2027-01-05" so you can test fallback behavior
    // (such as falling back to latestDate or default rates)
  },
};

describe("getTotalForCategoryInCycle root store computed state", () => {
  let store!: Store<StoreModel>;
  beforeEach(() => {
    store = createStore<StoreModel>(storeObject);
    vi.useFakeTimers();
  });

  afterEach(() => vi.useRealTimers());
  it("should get total amount for a given trans category in a given cycle (including prev cycles) and also convert amount to current currency in settings)", () => {
    vi.setSystemTime("2026-12-25T12:00:00Z");

    store.getActions().ratesCache.setRateCache(mockRatesCache.cache);
    store.getActions().history.setTransactions(mockTransactions);

    const getTotalForCategoryInCycle =
      store.getState().getTotalForCategoryInCycle;
    expect(getTotalForCategoryInCycle("transport")).toBe(
      parseFloat(((40 / 0.92) * 1560).toFixed(2)),
    );
    expect(getTotalForCategoryInCycle("food")).toBe(
      parseFloat(
        (25.555 * 1550 + 100 * 1540 + (30000 / 1500) * 1520).toFixed(2),
      ),
    );
    expect(getTotalForCategoryInCycle("food", true)).toBe(
      (45000 / 1500) * 1490,
    );

    store.getActions().settings.setCurrency("USD");
    expect(store.getState().getTotalForCategoryInCycle("transport")).toBe(
      parseFloat((40 / 0.92).toFixed(2)),
    );
    expect(store.getState().getTotalForCategoryInCycle("food")).toBe(145.55);
    expect(store.getState().getTotalForCategoryInCycle("food", true)).toBe(
      45000 / 1500,
    );
  });

  it("should return 0 for total amount if no trans exist for the category in a given cycle", () => {
    vi.setSystemTime("2026-12-25T12:00:00Z");

    store.getActions().ratesCache.setRateCache(mockRatesCache.cache);
    store.getActions().history.setTransactions(mockTransactions);

    expect(store.getState().getTotalForCategoryInCycle("shopping", true)).toBe(
      0,
    );
  });

  it("should fall back to latest date rates if no rates is available for the transaction date", () => {
    vi.setSystemTime("2027-01-12T12:00:00Z");

    store.getActions().ratesCache.setRateCache(mockRatesCache.cache);
    store.getActions().history.setTransactions(mockTransactions);

    expect(store.getState().getTotalForCategoryInCycle("health")).toBe(
      120 * 1560,
    ); // uses latest date rate of 1USD = 1560 naira (default currency)
  });

  it("should be able to apply custom budget cycles and get total amount based on that", () => {
    vi.setSystemTime("2027-01-13T12:00:00Z");

    store.getActions().ratesCache.setRateCache(mockRatesCache.cache);
    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().settings.setStartDate("2026-12-20");

    expect(store.getState().getTotalForCategoryInCycle("transport")).toBe(
      parseFloat(((40 / 0.92) * 1560).toFixed(2)),
    );

    expect(store.getState().getTotalForCategoryInCycle("health")).toBe(
      parseFloat((120 * 1560).toFixed(2)),
    );
  });

  it("should fall back to 1 when no available rates at all", () => {
    store.getActions().history.setTransactions(mockTransactions);

    expect(store.getState().getTotalForCategoryInCycle("food")).toBe(145.55);
  });
});
