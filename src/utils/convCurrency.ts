import type { CurrencyType } from "../types";

const convCurrency = (
  amount: number,
  toCurrency: CurrencyType,
  rateToUSD: number,
  targetCurrencyRate: number,
): number => {
  const amountInUSD = amount / rateToUSD;
  if (toCurrency === "USD") return parseFloat(amountInUSD.toFixed(2));
  return parseFloat((amountInUSD * targetCurrencyRate).toFixed(2));
};

export default convCurrency;
