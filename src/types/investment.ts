export interface Investment {
  id: string;
  type: InvestmentType;
  name: string;
  symbol?: string; // For stocks
  totalInvested: number;
  currentValue: number;
  units: number;
  averagePrice: number;
  currentPrice: number;
  createdAt: string;
  updatedAt: string;
  transactions: InvestmentTransaction[];
  isSIP?: boolean;
  sipDetails?: SIPDetails;
}

export type InvestmentType = "sip" | "stock" | "mutual_fund";

export interface InvestmentTransaction {
  id: string;
  investmentId: string;
  type: "buy" | "sell";
  units: number;
  pricePerUnit: number;
  totalAmount: number;
  date: string; // ISO string
  createdAt: string;
}

export interface SIPDetails {
  monthlyAmount: number;
  startDate: string;
  installmentDay: number; // Day of month (1-31)
  isActive: boolean;
  totalInstallments: number; // Number of installments completed
  nextInstallmentDate?: string;
}

export interface InvestmentAnalytics {
  absoluteReturn: number;
  absoluteReturnPercentage: number;
  xirr: number; // Annualized return
  durationMonths: number;
  averagePurchasePrice: number;
  currentPrice: number;
  totalUnits: number;
  rupeeCostAveragingBenefit?: number; // For SIPs
}

export interface InvestmentFormData {
  type: InvestmentType;
  name: string;
  symbol?: string;
  units: string;
  pricePerUnit: string;
  date: Date;
}

export interface InvestmentSummary {
  totalInvested: number;
  currentValue: number;
  totalGain: number;
  totalGainPercentage: number;
  byType: Record<
    InvestmentType,
    {
      invested: number;
      current: number;
      gain: number;
    }
  >;
}
