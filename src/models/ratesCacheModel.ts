import { persist, action, type Action } from "easy-peasy";
import type { CacheType } from "../types";

type RatesCacheModelType = {
  cache: CacheType;
  setRateCache: Action<RatesCacheModelType, CacheType>;
};

const ratesCacheModel: RatesCacheModelType = persist(
  {
    cache: {},
    setRateCache: action((state, payload) => {
      state.cache = { ...state.cache, ...payload };
    }),
  },
  { storage: localStorage },
);

export default ratesCacheModel;
