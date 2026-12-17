import { action, type Action } from "easy-peasy";

export type ActiveOutlet =
  "Dashboard" | "Goals" | "Settings" | "Budgets" | "Transactions" | "Analytics";

interface UiModelType {
  isCollapsed: boolean;
  setIsCollapsed: Action<UiModelType, boolean>;
  activeOutlet: ActiveOutlet | null;
  setActiveOutlet: Action<UiModelType, ActiveOutlet | null>;
  isLoading: boolean;
  setIsLoading: Action<UiModelType, boolean>;
  fetchError: null | string;
  setFetchError: Action<UiModelType, null | string>;
  isNavOpen: boolean;
  setIsNavOpen: Action<UiModelType, boolean>;
}

const uiModel: UiModelType = {
  isCollapsed: false,
  setIsCollapsed: action((state, payload) => {
    state.isCollapsed = payload;
  }),

  activeOutlet: "Dashboard",
  setActiveOutlet: action((state, payload) => {
    state.activeOutlet = payload;
  }),

  isLoading: false,
  setIsLoading: action((state, payload) => {
    state.isLoading = payload;
  }),

  fetchError: null,
  setFetchError: action((state, payload) => {
    state.fetchError = payload;
  }),

  isNavOpen: false,
  setIsNavOpen: action((state, payload) => {
    state.isNavOpen = payload;
  }),
};

export default uiModel;
