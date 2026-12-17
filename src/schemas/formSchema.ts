import { z } from "zod";

const CategorySchema = z.enum(
  [
    "food",
    "health",
    "shopping",
    "transport",
    "entertainment",
    "income",
    "bills",
  ],
  "Select a category",
);

const TypeSchema = z.enum(["expense", "income"], "Select a transaction type");

export const GoalSchema = z.object({
  name: z.string().min(1, "Goal name is required"),
  targetAmount: z.coerce
    .number<string>("Enter a valid target amount")
    .positive("Target amount must be greater than 0"),
  savedAmount: z.coerce
    .number<string>("Enter a valid saved amount")
    .nonnegative("Saved amount cannot be negative"),
  targetDate: z.string().min(1, "Select a target date"),
});

export const TransactionSchema = z.object({
  type: TypeSchema,
  amount: z.coerce
    .number<string>("Enter a valid amount")
    .positive("Amount must be greater than 0"),
  description: z.string().min(1, "Description is required"),
  category: CategorySchema,
  date: z.string().min(1, "Select a date"),
  note: z.string().optional(),
});

export const BudgetSchema = z.object({
  category: CategorySchema,
  limit: z.coerce
    .number<string>("Enter a valid budget limit")
    .positive("Budget limit must be greater than 0"),
});

export const ContributionSchema = z.object({
  amount: z.coerce
    .number<string>("Enter a valid contribution amount")
    .positive("Contribution must be greater than 0"),
});
