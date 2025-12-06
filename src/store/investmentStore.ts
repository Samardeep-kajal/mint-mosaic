import { create } from "zustand";
import {
  Investment,
  InvestmentFormData,
  InvestmentAnalytics,
} from "../types/investment";
import { investmentService } from "../services/investmentService";
import {
  calculateInvestmentAnalytics,
  calculateEnhancedPortfolioSummary,
} from "../utils/calculations";

interface InvestmentStore {
  investments: Investment[];
  loading: boolean;
  error: string | null;

  fetchInvestments: () => Promise<void>;
  addInvestment: (data: InvestmentFormData) => Promise<void>;
  updateInvestmentPrice: (id: string, newPrice: number) => Promise<void>;
  addTransaction: (
    investmentId: string,
    type: "buy" | "sell",
    units: number,
    pricePerUnit: number,
    date: Date
  ) => Promise<void>;
  addSIPInstallment: (
    investmentId: string,
    amount: number,
    pricePerUnit: number
  ) => Promise<void>;
  deleteInvestment: (id: string) => Promise<void>;
  getInvestmentAnalytics: (investmentId: string) => InvestmentAnalytics | null;
  getPortfolioSummary: () => ReturnType<
    typeof calculateEnhancedPortfolioSummary
  >;
}

export const useInvestmentStore = create<InvestmentStore>((set, get) => ({
  investments: [],
  loading: false,
  error: null,

  fetchInvestments: async () => {
    set({ loading: true, error: null });
    try {
      const investments = await investmentService.getAllInvestments();
      set({ investments, loading: false });
    } catch (error) {
      set({ error: "Failed to fetch investments", loading: false });
    }
  },

  addInvestment: async (data: InvestmentFormData) => {
    set({ loading: true, error: null });
    try {
      const newInvestment = await investmentService.addInvestment(data);
      set({
        investments: [...get().investments, newInvestment],
        loading: false,
      });
    } catch (error) {
      set({ error: "Failed to add investment", loading: false });
      throw error;
    }
  },

  updateInvestmentPrice: async (id: string, newPrice: number) => {
    set({ loading: true, error: null });
    try {
      const updated = await investmentService.updateInvestmentPrice(
        id,
        newPrice
      );
      if (updated) {
        set({
          investments: get().investments.map((inv) =>
            inv.id === id ? updated : inv
          ),
          loading: false,
        });
      }
    } catch (error) {
      set({ error: "Failed to update investment price", loading: false });
      throw error;
    }
  },

  addTransaction: async (
    investmentId: string,
    type: "buy" | "sell",
    units: number,
    pricePerUnit: number,
    date: Date
  ) => {
    set({ loading: true, error: null });
    try {
      const updated = await investmentService.addTransaction(
        investmentId,
        type,
        units,
        pricePerUnit,
        date
      );
      if (updated) {
        set({
          investments: get().investments.map((inv) =>
            inv.id === investmentId ? updated : inv
          ),
          loading: false,
        });
      }
    } catch (error) {
      set({ error: "Failed to add transaction", loading: false });
      throw error;
    }
  },

  deleteInvestment: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await investmentService.deleteInvestment(id);
      set({
        investments: get().investments.filter((inv) => inv.id !== id),
        loading: false,
      });
    } catch (error) {
      set({ error: "Failed to delete investment", loading: false });
      throw error;
    }
  },

  addSIPInstallment: async (
    investmentId: string,
    amount: number,
    pricePerUnit: number
  ) => {
    const investment = get().investments.find((inv) => inv.id === investmentId);
    if (!investment || !investment.isSIP) {
      throw new Error("Investment is not a SIP");
    }

    // Add transaction for the new installment
    await get().addTransaction(
      investmentId,
      "buy",
      amount / pricePerUnit,
      pricePerUnit,
      new Date()
    );

    // Update SIP details
    if (investment.sipDetails) {
      const updatedSipDetails = {
        ...investment.sipDetails,
        totalInstallments: investment.sipDetails.totalInstallments + 1,
      };

      // Update the investment with new SIP details
      const updated = {
        ...investment,
        sipDetails: updatedSipDetails,
      };

      set({
        investments: get().investments.map((inv) =>
          inv.id === investmentId ? updated : inv
        ),
      });

      // Persist to storage
      await investmentService.updateInvestmentPrice(investmentId, pricePerUnit);
    }
  },

  getInvestmentAnalytics: (investmentId: string) => {
    const investment = get().investments.find((inv) => inv.id === investmentId);
    if (!investment) return null;
    return calculateInvestmentAnalytics(investment);
  },

  getPortfolioSummary: () => {
    return calculateEnhancedPortfolioSummary(get().investments);
  },
}));
