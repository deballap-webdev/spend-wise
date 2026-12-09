import { action, persist, computed } from "easy-peasy";
import type { Action, Computed } from "easy-peasy";
import type { Transaction } from "../types";
import { parseISO } from "date-fns";

type HistoryModelType = {
  transactions: Transaction[];
  setTransactions: Action<HistoryModelType, Transaction[]>;
  addTransaction: Action<HistoryModelType, Transaction>;
  editTransaction: Action<HistoryModelType, Transaction>;
  deleteTransaction: Action<HistoryModelType, number>;
  recentTransactions: Computed<HistoryModelType, Transaction[]>;
  transactionsSortedByDate: Computed<HistoryModelType, Transaction[]>;
  getTransactionById: Computed<
    HistoryModelType,
    (id: number) => Transaction | undefined
  >;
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

    recentTransactions: computed((state) => {
      const now = Date.now();
      return [...state.transactions]
        .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())
        .filter((transaction) => parseISO(transaction.date).getTime() <= now)
        .slice(0, 4);
    }),

    getTransactionById: computed(
      (state) => (id) =>
        state.transactions.find((transaction) => id === transaction.id),
    ),

    transactionsSortedByDate: computed((state) => [
      ...state.transactions.sort(
        (a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime(),
      ),
    ]),
  },
  {
    storage: localStorage,
  },
);

export default historyModel;
