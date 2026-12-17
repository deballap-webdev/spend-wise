import type { Budget } from "../types";
import { persist, action, type Action } from "easy-peasy";

type AllocationsModelType = {
  budgets: Budget[];
  addBudget: Action<AllocationsModelType, Budget>;
  deleteBudget: Action<AllocationsModelType, number>;
  editBudget: Action<AllocationsModelType, Budget>;
  setBudgets: Action<AllocationsModelType, Budget[] | []>;
};

const allocationsModel: AllocationsModelType = persist(
  {
    budgets: [],
    addBudget: action((state, payload) => {
      state.budgets.push(payload);
    }),
    deleteBudget: action((state, payload) => {
      state.budgets = state.budgets.filter((budget) => budget.id !== payload);
    }),
    editBudget: action((state, payload) => {
      state.budgets = state.budgets.map((budget) => {
        return budget.id === payload.id ? payload : budget;
      });
    }),
    setBudgets: action((state, payload) => {
      state.budgets = payload;
    }),
  },
  {
    storage: localStorage,
  },
);

export default allocationsModel;
