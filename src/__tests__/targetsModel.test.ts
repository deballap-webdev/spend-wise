import { createStore } from "easy-peasy";
import { type StoreModel, storeObject } from "../store";
import { type Store } from "easy-peasy";
import type { Goal } from "../types";

const mockGoals: Goal[] = [
  {
    id: 1,
    currency: "NGN",
    savedAmount: 20000,
    targetAmount: 80000,
    targetDate: "2027-12-24",
    name: "Christmas presents",
  },

  {
    id: 2,
    currency: "USD",
    savedAmount: 0,
    targetAmount: 2000,
    targetDate: "2027-12-31",
    name: "Work gadgets",
  },

  {
    id: 3,
    currency: "EUR",
    savedAmount: 5,
    targetAmount: 30,
    targetDate: "2027-08-05",
    name: "Pet Bunny",
  },
];

describe("store targets model", () => {
  let store!: Store<StoreModel>;
  beforeEach(() => {
    store = createStore<StoreModel>(storeObject);
  });

  it("should initialize with goal as empty array", () => {
    expect(store.getState().targets.goals).toEqual([]);
  });

  it("should set goals properly", () => {
    const setGoals = store.getActions().targets.setGoals;

    expect(store.getState().targets.goals).toEqual([]);

    setGoals(mockGoals);

    expect(store.getState().targets.goals).toStrictEqual(mockGoals);

    setGoals([]);

    expect(store.getState().targets.goals).toEqual([]);
  });

  it("should edit the right goal object keys and goal by id", () => {
    const editGoal = store.getActions().targets.editGoal;

    expect(store.getState().targets.goals).toEqual([]);
    const goalToEdit = mockGoals.find((g) => g.id === 3) as Goal;

    editGoal({
      ...goalToEdit,
      targetDate: "2026-08-01",
    });

    store.getState().targets.goals.forEach((goal) => {
      if (goal.id !== 3) {
        expect(goal).toEqual(
          store.getState().targets.goals.find((g) => g.id === goal.id),
        );
      } else {
        expect(goal).not.toEqual(
          store.getState().targets.goals.find((g) => g.id === goal.id),
        );

        for (const key in goal) {
          const prevBudget = store
            .getState()
            .targets.goals.find((g) => g.id === goal.id);
          const prevValue = prevBudget
            ? prevBudget[key as keyof Goal]
            : undefined;
          const currentValue = goal[key as keyof Goal];
          if (key !== "targetDate") {
            expect(currentValue).toEqual(prevValue);
          } else {
            expect(currentValue).not.toEqual(prevValue);
          }
        }
      }
    });
  });

  it("it should delete the right goal using id", async () => {
    const deleteGoal = store.getActions().targets.deleteGoal;
    const setGoals = store.getActions().targets.setGoals;

    expect(store.getState().targets.goals).toEqual([]);
    setGoals(mockGoals);

    expect(store.getState().targets.goals).toEqual(mockGoals);
    deleteGoal(3);

    mockGoals.forEach((g) => {
      const goal = store
        .getState()
        .targets.goals.find((goal) => goal.id === g.id);
      if (g.id !== 3) {
        expect(goal).toEqual(g);
        expect(goal).toBeDefined();
      } else {
        expect(goal).not.toBeDefined();
      }
    });
  });

  it("should not edit or delete goal when no id matches", () => {
    const setGoals = store.getActions().targets.setGoals;
    const editGoal = store.getActions().targets.editGoal;
    const deleteGoal = store.getActions().targets.deleteGoal;

    expect(store.getState().targets.goals).toEqual([]);

    setGoals(mockGoals);
    expect(store.getState().targets.goals).toEqual(mockGoals);

    editGoal({
      id: 4,
      name: "New year party",
      savedAmount: 100000,
      currency: "NGN",
      targetAmount: 85000,
      targetDate: "2027-01-01",
    });
    expect(store.getState().targets.goals).toEqual(mockGoals);

    deleteGoal(4);
    expect(store.getState().targets.goals).toEqual(mockGoals);
  });

  it("should add goals correctly without affeting existing state", () => {
    const setGoals = store.getActions().targets.setGoals;
    const addGoal = store.getActions().targets.addGoal;

    expect(store.getState().targets.goals).toEqual([]);

    setGoals(mockGoals);
    expect(store.getState().targets.goals).toEqual(mockGoals);

    const newBudget: Goal = {
      id: 4,
      name: "New year party",
      savedAmount: 100000,
      currency: "NGN",
      targetAmount: 79000,
      targetDate: "2026-12-31",
    };

    addGoal(newBudget);

    expect(store.getState().targets.goals).toEqual([...mockGoals, newBudget]);
  });
});
