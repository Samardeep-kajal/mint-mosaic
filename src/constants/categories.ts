import { ExpenseCategory } from "../types/expense";
import { IncomeSource } from "../types/income";
import { InvestmentType } from "../types/investment";

export const EXPENSE_CATEGORIES: {
  value: ExpenseCategory;
  label: string;
  icon: string;
}[] = [
  { value: "food", label: "Food & Dining", icon: "restaurant" },
  { value: "transport", label: "Transport", icon: "car" },
  { value: "utilities", label: "Utilities", icon: "flash" },
  { value: "entertainment", label: "Entertainment", icon: "game-controller" },
  { value: "healthcare", label: "Healthcare", icon: "medical" },
  { value: "shopping", label: "Shopping", icon: "cart" },
  { value: "education", label: "Education", icon: "school" },
  { value: "other", label: "Other", icon: "ellipsis-horizontal" },
];

export const INCOME_SOURCES: {
  value: IncomeSource;
  label: string;
  icon: string;
}[] = [
  { value: "salary", label: "Salary", icon: "briefcase" },
  { value: "freelance", label: "Freelance", icon: "laptop" },
  { value: "business", label: "Business", icon: "business" },
  { value: "investment", label: "Investment", icon: "trending-up" },
  { value: "other", label: "Other", icon: "ellipsis-horizontal" },
];

export const INVESTMENT_TYPES: {
  value: InvestmentType;
  label: string;
  icon: string;
}[] = [
  { value: "sip", label: "SIP", icon: "repeat" },
  { value: "stock", label: "Stock", icon: "stats-chart" },
  { value: "mutual_fund", label: "Mutual Fund", icon: "pie-chart" },
];
