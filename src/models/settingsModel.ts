import { persist, action, computed } from "easy-peasy";
import type { Action, Computed } from "easy-peasy";
import type { CategoryType, CurrencyType, SymbolType } from "../types";

type SettingsModelType = {
  currency: CurrencyType;
  setCurrency: Action<SettingsModelType, CurrencyType>;
  isDark: boolean;
  setIsDark: Action<SettingsModelType, boolean>;
  startDate: string;
  setStartDate: Action<SettingsModelType, string>;
  defaultCategory: CategoryType;
  setDefaultCategory: Action<SettingsModelType, CategoryType>;
  symbol: Computed<SettingsModelType, SymbolType>;
};

const settingsModel: SettingsModelType = persist({
  currency: "NGN",
  setCurrency: action((state, payload) => {
    state.currency = payload;
  }),

  isDark: false,
  setIsDark: action((state, payload) => {
    state.isDark = payload;
  }),

  startDate: "",
  setStartDate: action((state, payload) => {
    state.startDate = payload;
  }),

  defaultCategory: "food",
  setDefaultCategory: action((state, payload) => {
    state.defaultCategory = payload;
  }),

  symbol: computed((state) =>
    state.currency === "USD" ? "$" : state.currency === "EUR" ? "€" : "₦",
  ),
});

export default settingsModel;
