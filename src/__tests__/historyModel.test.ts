import type { Transaction } from "../types";
import { createStore } from "easy-peasy";
import { type StoreModel, storeObject } from "../store";
import { type Store } from "easy-peasy";
import { parseISO } from "date-fns";

const mockTransactions: Transaction[] = [
  {
    id: 101,
    description: "Groceries",
    amount: 25000,
    note: "Weekly market run",
    rateToUSD: 1500,
    date: "2026-12-10",
    type: "expense",
    currency: "NGN",
    category: "food",
  },
  {
    id: 102,
    description: "Freelance payout",
    amount: 300,
    note: "Design task",
    rateToUSD: 1,
    date: "2026-12-18",
    type: "income",
    currency: "USD",
    category: "income",
  },
  {
    id: 103,
    description: "Bus fare",
    amount: 4500,
    rateToUSD: 1500,
    date: "2026-12-05",
    type: "expense",
    currency: "NGN",
    category: "transport",
  },
  {
    id: 104,
    description: "Movie night",
    amount: 18,
    note: "Cinema tickets",
    rateToUSD: 0.92,
    date: "2026-12-15",
    type: "expense",
    currency: "EUR",
    category: "entertainment",
  },
  {
    id: 105,
    description: "Pharmacy refill",
    amount: 12000,
    rateToUSD: 1500,
    date: "2026-11-28",
    type: "expense",
    currency: "NGN",
    category: "health",
  },
  {
    id: 106,
    description: "Future flight booking",
    amount: 500,
    note: "Scheduled for later",
    rateToUSD: 1,
    date: "2027-02-10",
    type: "expense",
    currency: "USD",
    category: "transport",
  },
];
// ### Why Each Item Is There
// * **Out-of-order dates (`2026-12-10`, `2026-12-18`, `2026-12-05`, `2026-12-15`, `2026-11-28`):** Lets you verify that `transactionsSortedByDate` sorts newest-first (`2026-12-18` down to `2026-11-28`)[span_3](start_span)[span_3](end_span).
// * **5 past transactions + 1 future transaction (`2027-02-10`):** Lets you test that `recentTransactions` filters out future dates (`parseISO(transaction.date).getTime() <= now`) and caps results at 4 items[span_4](start_span)[span_4](end_span).
// * **Distinct numeric IDs (`101`–`106`):** Easy to query with `getTransactionById(102)`, update with `editTransaction`, or remove with `deleteTransaction`, while testing non-matching IDs like `999`[span_5](start_span)[span_5](end_span).
// * **Mixed currencies (`NGN`, `USD`, `EUR`) and types (`expense`, `income`):** Matches the real `Transaction` shape[span_6](start_span)[span_6](end_span) so your fixtures stay realistic if you also test store selectors that convert currencies.

// *(Tip: Clone `mockTransactions` or pass fresh objects per test if a test mutates an item, so one test doesn't affect another.)*

describe("historyModel utils function", () => {
  let store!: Store<StoreModel>;

  beforeEach(() => {
    store = createStore<StoreModel>(storeObject);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should initialize with transaction as empty array", () => {
    expect(store.getState().history.transactions).toEqual([]);
  });

  it("should set transactions properly", () => {
    const setTransactions = store.getActions().history.setTransactions;
    expect(store.getState().history.transactions).toEqual([]);

    setTransactions(mockTransactions);
    expect(store.getState().history.transactions).toStrictEqual(
      mockTransactions,
    );

    setTransactions([]);
    expect(store.getState().history.transactions).toEqual([]);
  });

  it("should edit the right transaction object keys and transaction by id", () => {
    const editTransaction = store.getActions().history.editTransaction;

    expect(store.getState().history.transactions).toEqual([]);
    editTransaction({
      id: 103,
      description: "Bus fare",
      amount: 5000,
      rateToUSD: 1500,
      date: "2026-12-05",
      type: "expense",
      currency: "NGN",
      category: "transport",
    });

    store.getState().history.transactions.forEach((transaction) => {
      if (transaction.id !== 3) {
        expect(transaction).toEqual(
          store
            .getState()
            .history.transactions.find((t) => t.id === transaction.id),
        );
      } else {
        expect(transaction).not.toEqual(
          store
            .getState()
            .history.transactions.find((t) => t.id === transaction.id),
        );

        for (const key in transaction) {
          const prevBudget = store
            .getState()
            .history.transactions.find((t) => t.id === transaction.id);
          const prevValue = prevBudget
            ? prevBudget[key as keyof Transaction]
            : undefined;
          const currentValue = transaction[key as keyof Transaction];
          if (key !== "category") {
            expect(currentValue).toEqual(prevValue);
          } else {
            expect(currentValue).not.toEqual(prevValue);
          }
        }
      }
    });
  });

  it("it should delete the right transaction using id", async () => {
    const deleteTransaction = store.getActions().history.deleteTransaction;
    const setTransactions = store.getActions().history.setTransactions;

    expect(store.getState().history.transactions).toEqual([]);
    setTransactions(mockTransactions);

    expect(store.getState().history.transactions).toEqual(mockTransactions);
    deleteTransaction(3);

    mockTransactions.forEach((t) => {
      const transaction = store
        .getState()
        .history.transactions.find((transaction) => transaction.id === t.id);
      if (t.id !== 3) {
        {
          expect(transaction).toEqual(t);
          expect(transaction).toBeDefined();
        }
      } else {
        expect(transaction).not.toBeDefined();
      }
    });
  });

  it("should not edit or delete transaction when no id matches", () => {
    const setTransactions = store.getActions().history.setTransactions;
    const editTransaction = store.getActions().history.editTransaction;
    const deleteTransaction = store.getActions().history.deleteTransaction;

    expect(store.getState().history.transactions).toEqual([]);

    setTransactions(mockTransactions);
    expect(store.getState().history.transactions).toEqual(mockTransactions);

    editTransaction({
      id: 107,
      description: "Movie night",
      amount: 18,
      note: "Cinema tickets",
      rateToUSD: 0.92,
      date: "2026-12-15",
      type: "expense",
      currency: "EUR",
      category: "entertainment",
    });

    expect(store.getState().history.transactions).toEqual(mockTransactions);

    deleteTransaction(4);
    expect(store.getState().history.transactions).toEqual(mockTransactions);
  });

  it("should add transactions correctly without affeting existing state", () => {
    const setTransactions = store.getActions().history.setTransactions;
    const addTransaction = store.getActions().history.addTransaction;

    expect(store.getState().history.transactions).toEqual([]);

    setTransactions(mockTransactions);
    expect(store.getState().history.transactions).toEqual(mockTransactions);

    const newBudget: Transaction = {
      id: 107,
      description: "Football Game",
      amount: 18,
      note: "Match tickets",
      rateToUSD: 0.92,
      date: "2026-12-15",
      type: "expense",
      currency: "EUR",
      category: "entertainment",
    };

    addTransaction(newBudget);
    expect(store.getState().history.transactions).toEqual([
      ...mockTransactions,
      newBudget,
    ]);
  });

  it("should return trans if id matches and undefined otherwise", () => {
    const setTransactions = store.getActions().history.setTransactions;

    setTransactions(mockTransactions);
    expect(store.getState().history.transactions).toBe(mockTransactions);

    const getTransactionById = store.getState().history.getTransactionById;

    const matchedTrans = getTransactionById(103) as Transaction;
    expect(matchedTrans.id).toBe(103);
    expect(matchedTrans).toEqual({
      id: 103,
      description: "Bus fare",
      amount: 4500,
      rateToUSD: 1500,
      date: "2026-12-05",
      type: "expense",
      currency: "NGN",
      category: "transport",
    });

    const matchedTrans2 = getTransactionById(204);
    expect(matchedTrans2).not.toBeDefined();
  });

  it("should return 4 recent transactions", () => {
    const setTransactions = store.getActions().history.setTransactions;
    setTransactions(mockTransactions);
    const recentTransactions = store.getState().history.recentTransactions;
    expect(recentTransactions.length).toBe(4);
  });

  it("should exclude future dated trans in recent trans", () => {
    vi.setSystemTime("2026-12-30T12:00:00Z");
    const setTransactions = store.getActions().history.setTransactions;
    setTransactions(mockTransactions);
    const recentTransactions = store.getState().history.recentTransactions;

    recentTransactions.forEach((t) => {
      expect(parseISO(t.date).getTime()).toBeLessThan(Date.now());
    });

    const otherTransactions = mockTransactions.filter(
      (t) => recentTransactions.includes(t) === false,
    );

    expect(
      otherTransactions.some((t) => parseISO(t.date).getTime() > Date.now()),
    ).toBe(true);
  });

  it("should put most recent date first", () => {
    const setTransactions = store.getActions().history.setTransactions;
    setTransactions(mockTransactions);
    const recentTransactions = store.getState().history.recentTransactions;

    recentTransactions.reduce((prev, current) => {
      const isMoreRecent =
        parseISO(current.date).getTime() < parseISO(prev.date).getTime();
      expect(isMoreRecent).toBe(true);
      return current;
    });
  });

  it("should be array of trans sorted putting trans with more recent date first (including future dated trans)", () => {
    vi.setSystemTime("2026-12-30T12:00:00Z");
    const setTransactions = store.getActions().history.setTransactions;
    setTransactions(mockTransactions);
    const transactionsSortedByDate =
      store.getState().history.transactionsSortedByDate;
    transactionsSortedByDate.reduce((prev, current) => {
      const isMoreRecent =
        parseISO(current.date).getTime() < parseISO(prev.date).getTime();
      expect(isMoreRecent).toBe(true);
      return current;
    });

    expect(
      transactionsSortedByDate.find(
        (t) => parseISO(t.date).getTime() > Date.now(),
      ),
    ).toBeDefined();
  });

  it("should not mutate original transactions state", () => {
    store.getActions().history.setTransactions(mockTransactions);

    const transactionsSortedByDate =
      store.getState().history.transactionsSortedByDate;
    const transactions = store.getState().history.transactions;

    expect(transactionsSortedByDate).not.toEqual(transactions);
  });
});
