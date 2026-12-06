type TransactionType = "income" | "expense";
type currencyType = "NGN" | "EUR" | "USD";
type categoryType =
  "health" | "shopping" | "income" | "bills" | "entertainment" | "transport";

export interface Transaction {
  id: number;
  description: string;
  amount: number;
  note?: string;
  rateToUSD: number;
  date: string;
  type: TransactionType;
  currency: currencyType;
  category: categoryType;
}

export interface Budget {
  id: number;
  category: categoryType;
  limit: number;
  curremcy: currencyType;
}

export interface Goal {
  id: number;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
  currency: currencyType;
}
