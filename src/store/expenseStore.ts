import { create } from "zustand";
import { Expense, ExpenseFormData } from "../types/expense";
import { expenseService } from "../services/expenseService";

interface ExpenseStore {
  expenses: Expense[];
  loading: boolean;
  error: string | null;

  fetchExpenses: () => Promise<void>;
  addExpense: (data: ExpenseFormData) => Promise<void>;
  updateExpense: (id: string, data: Partial<ExpenseFormData>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}

export const useExpenseStore = create<ExpenseStore>((set, get) => ({
  expenses: [],
  loading: false,
  error: null,

  fetchExpenses: async () => {
    set({ loading: true, error: null });
    try {
      const expenses = await expenseService.getAllExpenses();
      set({ expenses, loading: false });
    } catch (error) {
      set({ error: "Failed to fetch expenses", loading: false });
    }
  },

  addExpense: async (data: ExpenseFormData) => {
    set({ loading: true, error: null });
    try {
      const newExpense = await expenseService.addExpense(data);
      set({ expenses: [...get().expenses, newExpense], loading: false });
    } catch (error) {
      set({ error: "Failed to add expense", loading: false });
      throw error;
    }
  },

  updateExpense: async (id: string, data: Partial<ExpenseFormData>) => {
    set({ loading: true, error: null });
    try {
      const updated = await expenseService.updateExpense(id, data);
      if (updated) {
        set({
          expenses: get().expenses.map((exp) =>
            exp.id === id ? updated : exp
          ),
          loading: false,
        });
      }
    } catch (error) {
      set({ error: "Failed to update expense", loading: false });
      throw error;
    }
  },

  deleteExpense: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await expenseService.deleteExpense(id);
      set({
        expenses: get().expenses.filter((exp) => exp.id !== id),
        loading: false,
      });
    } catch (error) {
      set({ error: "Failed to delete expense", loading: false });
      throw error;
    }
  },
}));
