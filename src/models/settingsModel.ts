import { persist, action, type Action } from "easy-peasy";
import type { CategoryType, CurrencyType } from "../types";

type SettingsModelType = {
  currency: CurrencyType;
  setCurrency: Action<SettingsModelType, CurrencyType>;
  isDark: boolean;
  setIsDark: Action<SettingsModelType, boolean>;
  startDate: string;
  setStartDate: Action<SettingsModelType, string>;
  defaultCategory: CategoryType;
  setDefaultCategory: Action<SettingsModelType, CategoryType>;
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
});

export default settingsModel;
