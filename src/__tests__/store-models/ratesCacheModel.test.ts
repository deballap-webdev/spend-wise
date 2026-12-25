import { createStore, type Store } from "easy-peasy";
import { storeObject, type StoreModel } from "../../store";
import type { CacheType } from "../../types";

const mockRatesCache: CacheType = {
  "2026-12-10": {
    USD: 1,
    EUR: 0.92,
    NGN: 1500,
  },

  "2026-12-18": {
    USD: 1,
    EUR: 0.94,
    NGN: 1550,
  },
};

const extraRateEntry: CacheType = {
  "2026-12-22": {
    USD: 1,
    EUR: 0.93,
    NGN: 1600,
  },
};

describe("store ratesCache model", () => {
  let store!: Store<StoreModel>;

  beforeEach(() => {
    store = createStore<StoreModel>(storeObject);
  });

  it("should initialize with empty rates cache object", () => {
    expect(store.getState().ratesCache.cache).toEqual({});
  });

  it("should merge payload without wiping out or mutating sibling cache items", () => {
    const setRateCache = store.getActions().ratesCache.setRateCache;
    setRateCache(mockRatesCache);
    expect(store.getState().ratesCache.cache).toEqual(mockRatesCache);

    setRateCache(extraRateEntry);
    expect(store.getState().ratesCache.cache).toEqual({
      ...mockRatesCache,
      ...extraRateEntry,
    });
  });

  it("should return latest date as undefined when cache is empty and return latest date when cache is populated", () => {
    expect(store.getState().ratesCache.latestDate).toBe(undefined);

    const setRateCache = store.getActions().ratesCache.setRateCache;
    setRateCache(mockRatesCache);
    expect(store.getState().ratesCache.latestDate).toBe("2026-12-18");

    setRateCache(extraRateEntry);
    expect(store.getState().ratesCache.latestDate).toBe("2026-12-22");
  });
});
