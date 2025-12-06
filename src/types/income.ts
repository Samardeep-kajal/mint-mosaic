export type IncomeSource =
  | "salary"
  | "freelance"
  | "business"
  | "investment"
  | "other";

export interface Income {
  id: string;
  amount: number;
  source: IncomeSource;
  description: string;
  date: string; // ISO string format
  isRecurring: boolean;
  recurringDay?: number; // Day of month (1-31)
  createdAt: string;
  updatedAt: string;
}

export interface IncomeFormData {
  amount: string;
  source: IncomeSource;
  description: string;
  date: Date;
  isRecurring: boolean;
  recurringDay?: number;
}

export interface MonthlyIncomeSummary {
  month: string;
  total: number;
  bySource: Record<IncomeSource, number>;
}
