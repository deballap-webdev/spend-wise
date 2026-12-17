import type {
  CacheType,
  CurrencyType,
  SymbolType,
  Transaction,
} from "../types";
import convCurrency from "./convCurrency";
import getCurrencyRate from "./getCurrencyRate";

const exportToCSV = (
  transactions: Transaction[],
  symbol: SymbolType,
  currency: CurrencyType,
  cache: CacheType,
): void => {
  const headers = [
    "Description",
    "Category",
    "Type",
    "Date",
    `Amount (${symbol})`,
  ];

  const latestDate = Object.keys(cache).sort().pop();

  const rows = transactions.map((t) => {
    const targetRate = getCurrencyRate(cache, currency, t.date, latestDate);
    const convAmount = convCurrency(
      t.amount,
      currency,
      t.rateToUSD,
      targetRate,
    );
    return [`"${t.description}"`, t.category, t.type, t.date, convAmount];
  });

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `spendwise-transactions-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(link);

  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export default exportToCSV;
