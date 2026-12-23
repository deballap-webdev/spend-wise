export type TransactionType = "income" | "expense";
export type CurrencyType = "NGN" | "EUR" | "USD";
export type CategoryType =
  | "health"
  | "shopping"
  | "income"
  | "bills"
  | "entertainment"
  | "transport"
  | "food";

export type SymbolType = "₦" | "$" | "€";
export type CacheItemType = Record<CurrencyType, number>;
export type CacheType = {
  [key: string]: CacheItemType;
};

export interface Transaction {
  id: number;
  description: string;
  amount: number;
  note?: string;
  rateToUSD: number;
  date: string;
  type: TransactionType;
  currency: CurrencyType;
  category: CategoryType;
}

type BudgetCategory = Exclude<CategoryType, "income">;

export interface Budget {
  id: number;
  category: BudgetCategory;
  limit: number;
  currency: CurrencyType;
}

export interface Goal {
  id: number;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
  currency: CurrencyType;
}
