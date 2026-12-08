import { action, persist, type Action } from "easy-peasy";
import type { Transaction } from "../types";

type HistoryModelType = {
  transactions: Transaction[];
  setTransactions: Action<HistoryModelType, Transaction[]>;
  addTransaction: Action<HistoryModelType, Transaction>;
  editTransaction: Action<HistoryModelType, Transaction>;
  deleteTransaction: Action<HistoryModelType, number>;
};

const historyModel: HistoryModelType = persist(
  {
    transactions: [],
    setTransactions: action((state, payload) => {
      state.transactions = payload;
    }),

    addTransaction: action((state, payload) => {
      state.transactions.push(payload);
    }),

    editTransaction: action((state, payload) => {
      state.transactions = state.transactions.map((trans) =>
        trans.id === payload.id ? payload : trans,
      );
    }),

    deleteTransaction: action((state, payload) => {
      state.transactions = state.transactions.filter(
        (trans) => trans.id !== payload,
      );
    }),
  },
  {
    storage: localStorage,
  },
);

export default historyModel;
