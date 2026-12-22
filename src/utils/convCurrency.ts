import type { CurrencyType } from "../types";

const convCurrency = (
  amount: number,
  toCurrency: CurrencyType,
  rateToUSD: number,
  targetCurrencyRate: number,
): number => {
  const amountInUSD = amount / rateToUSD;
  if (toCurrency === "USD") return parseFloat(amountInUSD.toFixed(2));
  const amountInCurrency = amountInUSD * targetCurrencyRate;
  const dp = amountInCurrency >= 0.01 ? 2 : 3;
  return parseFloat(amountInCurrency.toFixed(dp));
};

export default convCurrency;
