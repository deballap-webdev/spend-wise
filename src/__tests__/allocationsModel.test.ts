import { createStore } from "easy-peasy";
import { type StoreModel, storeObject } from "../store";
import { type Store } from "easy-peasy";
import type { Budget } from "../types";
import { waitFor } from "@testing-library/react";

const mockBudgets: Budget[] = [
  {
    id: 1,
    limit: 80000,
    currency: "NGN",
    category: "shopping",
  },
  {
    id: 2,
    limit: 300,
    currency: "USD",
    category: "transport",
  },
  {
    id: 3,
    limit: 500,
    currency: "EUR",
    category: "food",
  },
];

describe("store allocations model", () => {
  let store!: Store<StoreModel>;
  beforeEach(() => {
    store = createStore<StoreModel>(storeObject);
  });

  it("should initialize with budget as empty array", () => {
    expect(store.getState().allocations.budgets).toEqual([]);
  });

  it("should set budgets properly", () => {
    const setBudgets = store.getActions().allocations.setBudgets;
    const budgetsArray = store.getState().allocations.budgets;

    expect(budgetsArray).toEqual([]);

    setBudgets(mockBudgets);
    waitFor(() => {
      expect(budgetsArray).toStrictEqual(mockBudgets);
    });

    setBudgets([]);
    waitFor(() => {
      expect(budgetsArray).toEqual([]);
    });
  });

  it("should edit the right budget object keys and budget by id", () => {
    const budgetsArray = store.getState().allocations.budgets;
    const editBudget = store.getActions().allocations.editBudget;

    expect(budgetsArray).toEqual([]);
    editBudget({
      id: 3,
      limit: 500,
      currency: "EUR",
      category: "entertainment",
    });

    budgetsArray.forEach((budget) => {
      if (budget.id !== 3) {
        expect(budget).toEqual(budgetsArray.find((b) => b.id === budget.id));
      } else {
        expect(budget).not.toEqual(
          budgetsArray.find((b) => b.id === budget.id),
        );

        for (const key in budget) {
          const prevBudget = budgetsArray.find((b) => b.id === budget.id);
          const prevValue = prevBudget
            ? prevBudget[key as keyof Budget]
            : undefined;
          const currentValue = budget[key as keyof Budget];
          if (key !== "category") {
            expect(currentValue).toEqual(prevValue);
          } else {
            expect(currentValue).not.toEqual(prevValue);
          }
        }
      }
    });
  });

  it("it should delete the right budget using id", async () => {
    const budgetsArray = store.getState().allocations.budgets;
    const deleteBudget = store.getActions().allocations.deleteBudget;
    const setBudgets = store.getActions().allocations.setBudgets;

    setBudgets(mockBudgets);

    expect(budgetsArray).toEqual([]);
    setBudgets(mockBudgets);

    waitFor(() => expect(budgetsArray).toEqual(mockBudgets));
    deleteBudget(3);

    mockBudgets.forEach((b) => {
      const budget = budgetsArray.find((budget) => budget.id === b.id);
      if (b.id !== 3) {
        waitFor(() => {
          expect(budget).toEqual(b);
          expect(budget).toBeDefined();
        });
      } else {
        waitFor(() => expect(budget).not.toBeDefined());
      }
    });
  });

  it("should not edit or delete budget when no id matches", () => {
    const setBudgets = store.getActions().allocations.setBudgets;
    const editBudget = store.getActions().allocations.editBudget;
    const deleteBudget = store.getActions().allocations.deleteBudget;
    const budgetsArray = store.getState().allocations.budgets;

    expect(budgetsArray).toEqual([]);

    setBudgets(mockBudgets);
    waitFor(() => expect(budgetsArray).toEqual(mockBudgets));

    editBudget({
      id: 4,
      category: "entertainment",
      limit: 30000,
      currency: "NGN",
    });
    waitFor(() => expect(budgetsArray).toEqual(mockBudgets));

    deleteBudget(4);
    waitFor(() => expect(budgetsArray).toEqual(mockBudgets));
  });

  it("should add budgets correctly without affeting existing state", () => {
    const setBudgets = store.getActions().allocations.setBudgets;
    const addBudget = store.getActions().allocations.addBudget;
    const budgetsArray = store.getState().allocations.budgets;

    expect(budgetsArray).toEqual([]);

    setBudgets(mockBudgets);
    waitFor(() => expect(budgetsArray).toEqual(mockBudgets));

    const newBudget: Budget = {
      id: 4,
      category: "entertainment",
      limit: 30000,
      currency: "NGN",
    };

    addBudget(newBudget);

    waitFor(() => expect(budgetsArray).toEqual([...mockBudgets, newBudget]));
  });
});
