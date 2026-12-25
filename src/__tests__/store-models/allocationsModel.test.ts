import { createStore } from "easy-peasy";
import { type StoreModel, storeObject } from "../../store";
import { type Store } from "easy-peasy";
import type { Budget } from "../../types";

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
    expect(store.getState().allocations.budgets).toEqual([]);

    setBudgets(mockBudgets);
    expect(store.getState().allocations.budgets).toStrictEqual(mockBudgets);

    setBudgets([]);
    expect(store.getState().allocations.budgets).toEqual([]);
  });

  it("should edit the right budget object keys and budget by id", () => {
    const editBudget = store.getActions().allocations.editBudget;
    const setBudgets = store.getActions().allocations.setBudgets;

    expect(store.getState().allocations.budgets).toEqual([]);
    setBudgets(mockBudgets);

    editBudget({
      id: 3,
      limit: 500,
      currency: "EUR",
      category: "entertainment",
    });

    store.getState().allocations.budgets.forEach((budget) => {
      if (budget.id !== 3) {
        expect(budget).toStrictEqual(
          mockBudgets.find((b) => b.id === budget.id),
        );
      } else {
        expect(budget).not.toStrictEqual(
          mockBudgets.find((b) => b.id === budget.id),
        );

        for (const key in budget) {
          const prevBudget = mockBudgets.find((b) => b.id === budget.id);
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
    const deleteBudget = store.getActions().allocations.deleteBudget;
    const setBudgets = store.getActions().allocations.setBudgets;

    expect(store.getState().allocations.budgets).toEqual([]);
    setBudgets(mockBudgets);

    expect(store.getState().allocations.budgets).toEqual(mockBudgets);
    deleteBudget(3);

    mockBudgets.forEach((b) => {
      const budget = store
        .getState()
        .allocations.budgets.find((budget) => budget.id === b.id);
      if (b.id !== 3) {
        {
          expect(budget).toEqual(b);
          expect(budget).toBeDefined();
        }
      } else {
        expect(budget).not.toBeDefined();
      }
    });
  });

  it("should not edit or delete budget when no id matches", () => {
    const setBudgets = store.getActions().allocations.setBudgets;
    const editBudget = store.getActions().allocations.editBudget;
    const deleteBudget = store.getActions().allocations.deleteBudget;

    expect(store.getState().allocations.budgets).toEqual([]);

    setBudgets(mockBudgets);
    expect(store.getState().allocations.budgets).toEqual(mockBudgets);

    editBudget({
      id: 4,
      category: "entertainment",
      limit: 30000,
      currency: "NGN",
    });

    expect(store.getState().allocations.budgets).toEqual(mockBudgets);

    deleteBudget(4);
    expect(store.getState().allocations.budgets).toEqual(mockBudgets);
  });

  it("should add budgets correctly without affeting existing state", () => {
    const setBudgets = store.getActions().allocations.setBudgets;
    const addBudget = store.getActions().allocations.addBudget;

    expect(store.getState().allocations.budgets).toEqual([]);

    setBudgets(mockBudgets);
    expect(store.getState().allocations.budgets).toEqual(mockBudgets);

    const newBudget: Budget = {
      id: 4,
      category: "entertainment",
      limit: 30000,
      currency: "NGN",
    };

    addBudget(newBudget);
    expect(store.getState().allocations.budgets).toEqual([
      ...mockBudgets,
      newBudget,
    ]);
  });
});
