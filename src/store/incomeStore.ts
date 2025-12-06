import { create } from "zustand";
import { Income, IncomeFormData } from "../types/income";
import { incomeService } from "../services/incomeService";

interface IncomeStore {
  income: Income[];
  loading: boolean;
  error: string | null;

  fetchIncome: () => Promise<void>;
  addIncome: (data: IncomeFormData) => Promise<void>;
  updateIncome: (id: string, data: Partial<IncomeFormData>) => Promise<void>;
  deleteIncome: (id: string) => Promise<void>;
}

export const useIncomeStore = create<IncomeStore>((set, get) => ({
  income: [],
  loading: false,
  error: null,

  fetchIncome: async () => {
    set({ loading: true, error: null });
    try {
      const income = await incomeService.getAllIncome();
      set({ income, loading: false });
    } catch (error) {
      set({ error: "Failed to fetch income", loading: false });
    }
  },

  addIncome: async (data: IncomeFormData) => {
    set({ loading: true, error: null });
    try {
      const newIncome = await incomeService.addIncome(data);
      set({ income: [...get().income, newIncome], loading: false });
    } catch (error) {
      set({ error: "Failed to add income", loading: false });
      throw error;
    }
  },

  updateIncome: async (id: string, data: Partial<IncomeFormData>) => {
    set({ loading: true, error: null });
    try {
      const updated = await incomeService.updateIncome(id, data);
      if (updated) {
        set({
          income: get().income.map((inc) => (inc.id === id ? updated : inc)),
          loading: false,
        });
      }
    } catch (error) {
      set({ error: "Failed to update income", loading: false });
      throw error;
    }
  },

  deleteIncome: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await incomeService.deleteIncome(id);
      set({
        income: get().income.filter((inc) => inc.id !== id),
        loading: false,
      });
    } catch (error) {
      set({ error: "Failed to delete income", loading: false });
      throw error;
    }
  },
}));
