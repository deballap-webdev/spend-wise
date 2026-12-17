import { persist, action, computed } from "easy-peasy";
import type { Action, Computed } from "easy-peasy";
import type { CacheType } from "../types";

type RatesCacheModelType = {
  cache: CacheType;
  setRateCache: Action<RatesCacheModelType, CacheType>;
  latestDate: Computed<RatesCacheModelType, string | undefined>;
};

const ratesCacheModel: RatesCacheModelType = persist(
  {
    cache: {},
    setRateCache: action((state, payload) => {
      state.cache = { ...state.cache, ...payload };
    }),
    latestDate: computed((state) => Object.keys(state.cache).sort().pop()),
  },
  { storage: localStorage },
);

export default ratesCacheModel;
