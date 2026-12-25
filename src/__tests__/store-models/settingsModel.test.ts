import { createStore, type Store } from "easy-peasy";
import { storeObject, type StoreModel } from "../../store";

describe("store settings model", () => {
  let store!: Store<StoreModel>;
  beforeEach(() => (store = createStore<StoreModel>(storeObject)));

  it("should initialize with correct defaults", () => {
    const settingsModel = store.getState().settings;
    expect(settingsModel.currency).toBe("NGN");
    expect(settingsModel.defaultCategory).toBe("food");
    expect(settingsModel.startDate).toBe("");
    expect(settingsModel.symbol).toBe("₦");
    expect(settingsModel.isDark).toBe(false);
  });

  it("should return the right currency symbol", () => {
    const setCurrency = store.getActions().settings.setCurrency;

    expect(store.getState().settings.symbol).toBe("₦");

    setCurrency("USD");
    expect(store.getState().settings.symbol).toBe("$");

    setCurrency("EUR");
    expect(store.getState().settings.symbol).toBe("€");

    setCurrency("NGN");
    expect(store.getState().settings.symbol).toBe("₦");
  });
});
