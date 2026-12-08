import { createStore, action, computed, persist } from "easy-peasy";
import { parseISO } from "date-fns";
import filterTransByBudgetCycle, { getTransInPrevCycle } from "./utils/filterTransByBudgetCycle";
import convCurrency from "./utils/convCurrency";
import historyModel from "./models/historyModel"
import settingsModel from "./models/settingsModel";
import allocationsModel from "./models/allocationsModel";
import targetsModel from "./models/targetsModel";
import ratesCacheModel from "./models/ratesCacheModel";
import uiModel from "./models/uiModel";

export default createStore({
  getTotalAmountInCycle: computed((state) => (type, prev) => {
    const filterFunc = prev ? getTransInPrevCycle : filterTransByBudgetCycle
    const transInCycle = filterFunc(state.history.transactions, state.settings.startDate)
    const totalInCurrency = transInCycle.reduce((accum, transaction) => {
      const targetRate = state.ratesCache.cache[transaction.date][state.settings.currency]
      const amountInCurrency = convCurrency(transaction.amount, state.settings.currency, transaction.rateToUSD, targetRate)
      return transaction.type === type ? amountInCurrency + accum : accum;
    }, 0)
    return parseFloat(totalInCurrency.toFixed(2));
  }),

  getTotalForCategoryInCycle: computed((state) => (category, prev) => {
    const filterFunc = prev ? getTransInPrevCycle : filterTransByBudgetCycle
    const transInCycle = filterFunc(state.history.transactions, state.settings.startDate)
    const totalInCurrency = transInCycle.filter((transaction) => transaction.category === category)
      .reduce((accum, transaction) => {
        const targetRate = state.ratesCache.cache[transaction.date][state.settings.currency]

        const amountInCurrency = convCurrency(transaction.amount, state.settings.currency, transaction.rateToUSD, targetRate)
        return accum + amountInCurrency
      }, 0)
    return parseFloat(totalInCurrency.toFixed(2))
  }),

  getPercentExpenseInCycle: computed((state) => (category) => {
    const totalExpense = state.getTotalAmountInCycle("expense");
    if (totalExpense === 0) return 0;
    return (state.getTotalForCategoryInCycle(category) / totalExpense) * 100;
  }),

  categoryArray: [
    { value: "food", label: "Food" },
    { value: "entertainment", label: "Entertainment" },
    { value: "bills", label: "Bills" },
    { value: "transport", label: "Transport" },
    { value: "health", label: "Health" },
    { value: "shopping", label: "Shopping" },
    { value: "income", label: "Income" }
  ],

  typeArray: [
    { value: "income", label: "income" },
    { value: "expense", label: "Expense" },
  ],

  getFilteredCategories: computed(state => type => {
    if (type === "income") return state.categoryArray.filter(cat => cat.value === "income")
    return state.categoryArray.filter(cat => cat.value !== "income")
  }),

  allocations: allocationsModel,
  targets: targetsModel,
  ratesCache: ratesCacheModel,
  history: historyModel,
  settings: settingsModel,
  ui: uiModel,

  changeInBal: computed(state => {
    const thisCycleBal = state.getTotalAmountInCycle("income") - state.getTotalAmountInCycle("expense")
    const prevCycleBal = state.getTotalAmountInCycle("income", true) - state.getTotalAmountInCycle("expense", true)
    return parseFloat((thisCycleBal - prevCycleBal).toFixed(2))
  }),

  changeInExpense: computed(state => {
    const thisCycleExpense = state.getTotalAmountInCycle("expense")
    const prevCycleExpense = state.getTotalAmountInCycle("expense", true)
    return parseFloat((thisCycleExpense - prevCycleExpense).toFixed(2))
  }),

  changeInIncome: computed(state => {
    const thisCycleIncome = state.getTotalAmountInCycle("income")
    const prevCycleIncome = state.getTotalAmountInCycle("income", true)
    return parseFloat((thisCycleIncome - prevCycleIncome).toFixed(2))
  }),
}
);


// isLoading: false,
// setIsLoading: action((state, payload) => { state.isLoading = payload }),
// fetchError: null,
// setFetchError: action((state, payload) => {
//   state.fetchError = payload
// }),
// isCollapsed: false,
// setIsCollapsed: action((state, payload) => {
//   state.isCollapsed = payload;
// }),
// activeOutlet: "Dashboard",
// setActiveOutlet: action((state, payload) => {
//   state.activeOutlet = payload;
// }),
// isNavOpen: false,
// setIsNavOpen: action((state, payload) => {
//   state.isNavOpen = payload
// }),
// latestDate: computed(state => Object.keys(state.ratesCache.cache).sort().pop()),
// recentTransactions: computed((state) => {
//  const now = Date.now()
//  return [...state.history.transactions].sort(
//    (a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime(),
//  ).filter(
//   (transaction) => parseISO(transaction.date).getTime() <= now,
//  )
//    .slice(0, 4)
// },
// ),
// transactionsSortedByDate: computed((state) =>
//   [...state.history.transactions].sort(
//     (a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime(),
//   ),
// ),