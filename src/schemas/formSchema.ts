import { z } from "zod";

const CategorySchema = z.enum([
  "food",
  "health",
  "shopping",
  "transport",
  "entertainment",
  "income",
  "bills",
]);

const TypeSchema = z.enum(["expense", "income"]);

export const GoalSchema = z.object({
  name: z.string().min(1),
  targetAmount: z.coerce.number<string>().positive(),
  savedAmount: z.coerce.number<string>().positive(),
  targetDate: z.string(),
});

export const TransactionSchema = z.object({
  type: TypeSchema,
  amount: z.coerce.number<string>().positive(),
  description: z.string(),
  category: CategorySchema,
  date: z.string(),
  notes: z.string().optional(),
});

export const BudgetSchema = z.object({
  category: CategorySchema,
  limit: z.coerce.number<string>().positive(),
});

export const ContributionSchema = z.object({
  amount: z.coerce.number<string>().positive(),
});
