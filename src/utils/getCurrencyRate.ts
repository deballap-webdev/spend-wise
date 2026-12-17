import type { CacheType, CurrencyType } from "../types/index";

const getCurrencyRate = (
  cache: CacheType,
  currency: CurrencyType,
  preferedDate?: string,
  latestDate?: string,
) => {
  if (currency === "USD") return 1;
  if (preferedDate && cache[preferedDate]?.[currency])
    return cache[preferedDate][currency];
  if (latestDate && cache[latestDate]?.[currency])
    return cache[latestDate][currency];
  return 1;
};

export default getCurrencyRate;
