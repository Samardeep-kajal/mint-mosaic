import { Expense, MonthlyExpenseSummary } from "../types/expense";
import { Income, MonthlyIncomeSummary } from "../types/income";
import { Investment, InvestmentSummary } from "../types/investment";
import { isDateInRange, getMonthName } from "./dateHelpers";

export const calculateMonthlyExpenses = (
  expenses: Expense[],
  start: Date,
  end: Date
): MonthlyExpenseSummary => {
  const filteredExpenses = expenses.filter((expense) =>
    isDateInRange(expense.date, start, end)
  );

  const total = filteredExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const byCategory = filteredExpenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  return {
    month: getMonthName(start),
    total,
    byCategory: byCategory as any,
  };
};

export const calculateMonthlyIncome = (
  income: Income[],
  start: Date,
  end: Date
): MonthlyIncomeSummary => {
  const filteredIncome = income.filter((inc) =>
    isDateInRange(inc.date, start, end)
  );

  const total = filteredIncome.reduce((sum, inc) => sum + inc.amount, 0);

  const bySource = filteredIncome.reduce((acc, inc) => {
    acc[inc.source] = (acc[inc.source] || 0) + inc.amount;
    return acc;
  }, {} as Record<string, number>);

  return {
    month: getMonthName(start),
    total,
    bySource: bySource as any,
  };
};

export const calculateInvestmentSummary = (
  investments: Investment[]
): InvestmentSummary => {
  const totalInvested = investments.reduce(
    (sum, inv) => sum + inv.totalInvested,
    0
  );
  const currentValue = investments.reduce(
    (sum, inv) => sum + inv.currentValue,
    0
  );
  const totalGain = currentValue - totalInvested;
  const totalGainPercentage =
    totalInvested > 0 ? (totalGain / totalInvested) * 100 : 0;

  const byType = investments.reduce((acc, inv) => {
    if (!acc[inv.type]) {
      acc[inv.type] = { invested: 0, current: 0, gain: 0 };
    }
    acc[inv.type].invested += inv.totalInvested;
    acc[inv.type].current += inv.currentValue;
    acc[inv.type].gain += inv.currentValue - inv.totalInvested;
    return acc;
  }, {} as Record<string, { invested: number; current: number; gain: number }>);

  return {
    totalInvested,
    currentValue,
    totalGain,
    totalGainPercentage,
    byType: byType as any,
  };
};

export const calculateNetWorth = (
  totalIncome: number,
  totalExpenses: number,
  investmentValue: number
): number => {
  return totalIncome - totalExpenses + investmentValue;
};

export const calculateSavingsRate = (
  totalIncome: number,
  totalExpenses: number
): number => {
  if (totalIncome === 0) return 0;
  return ((totalIncome - totalExpenses) / totalIncome) * 100;
};

// ============= Enhanced Investment Analytics =============

// Calculate XIRR (Extended Internal Rate of Return) for investments
// This is the most accurate way to calculate returns for SIPs and multiple transactions
export function calculateXIRR(
  transactions: { date: string; amount: number; type: "buy" | "sell" }[],
  currentValue: number,
  currentDate: Date = new Date()
): number {
  if (transactions.length === 0) return 0;

  // Prepare cash flows: negative for investments, positive for current value
  const cashFlows: { date: Date; amount: number }[] = transactions.map((t) => ({
    date: new Date(t.date),
    amount: t.type === "buy" ? -t.amount : t.amount,
  }));

  // Add current value as final cash flow
  cashFlows.push({
    date: currentDate,
    amount: currentValue,
  });

  // Use Newton-Raphson method to find XIRR
  const guess = 0.1; // Initial guess: 10%
  const tolerance = 0.0001;
  const maxIterations = 100;

  let rate = guess;

  for (let i = 0; i < maxIterations; i++) {
    let npv = 0;
    let dnpv = 0;

    cashFlows.forEach((cf) => {
      const years = daysBetween(cashFlows[0].date, cf.date) / 365;
      npv += cf.amount / Math.pow(1 + rate, years);
      dnpv += (-years * cf.amount) / Math.pow(1 + rate, years + 1);
    });

    const newRate = rate - npv / dnpv;

    if (Math.abs(newRate - rate) < tolerance) {
      return newRate * 100; // Return as percentage
    }

    rate = newRate;
  }

  return rate * 100; // Return as percentage
}

// Calculate days between two dates
function daysBetween(date1: Date, date2: Date): number {
  const diff = date2.getTime() - date1.getTime();
  return diff / (1000 * 60 * 60 * 24);
}

// Calculate simple return percentage
export function calculateSimpleReturn(
  invested: number,
  current: number
): number {
  if (invested === 0) return 0;
  return ((current - invested) / invested) * 100;
}

// Calculate absolute return
export function calculateAbsoluteReturn(
  invested: number,
  current: number
): number {
  return current - invested;
}

// Calculate comprehensive analytics for an investment
export function calculateInvestmentAnalytics(investment: Investment): {
  absoluteReturn: number;
  absoluteReturnPercentage: number;
  xirr: number;
  durationMonths: number;
  averagePurchasePrice: number;
  currentPrice: number;
  totalUnits: number;
  rupeeCostAveragingBenefit?: number;
} {
  const absoluteReturn = calculateAbsoluteReturn(
    investment.totalInvested,
    investment.currentValue
  );
  const absoluteReturnPercentage = calculateSimpleReturn(
    investment.totalInvested,
    investment.currentValue
  );

  const transactionsForXIRR = investment.transactions.map((t) => ({
    date: t.date,
    amount: t.totalAmount,
    type: t.type,
  }));

  const xirr = calculateXIRR(transactionsForXIRR, investment.currentValue);

  const durationMonths = calculateDurationMonths(
    new Date(investment.createdAt),
    new Date()
  );

  const rupeeCostAveragingBenefit = investment.isSIP
    ? calculateRupeeCostAveragingBenefit(investment)
    : undefined;

  return {
    absoluteReturn,
    absoluteReturnPercentage,
    xirr,
    durationMonths,
    averagePurchasePrice: investment.averagePrice,
    currentPrice: investment.currentPrice,
    totalUnits: investment.units,
    rupeeCostAveragingBenefit,
  };
}

// Calculate duration in months
function calculateDurationMonths(startDate: Date, endDate: Date): number {
  const months =
    (endDate.getFullYear() - startDate.getFullYear()) * 12 +
    endDate.getMonth() -
    startDate.getMonth();
  return Math.max(0, months);
}

// Calculate Rupee Cost Averaging benefit for SIPs
// This shows how much benefit you got from investing at different prices
function calculateRupeeCostAveragingBenefit(investment: Investment): number {
  if (!investment.isSIP || investment.transactions.length === 0) return 0;

  // Calculate what units you would have if you bought everything at first price
  const firstTransaction = investment.transactions[0];
  const firstPrice = firstTransaction.pricePerUnit;
  const totalInvested = investment.totalInvested;

  const unitsAtFirstPrice = totalInvested / firstPrice;
  const actualUnits = investment.units;

  // Benefit in terms of extra units gained
  const extraUnits = actualUnits - unitsAtFirstPrice;
  const benefitValue = extraUnits * investment.currentPrice;

  return benefitValue;
}

// Calculate portfolio summary with SIP commitment
export function calculateEnhancedPortfolioSummary(investments: Investment[]): {
  totalInvested: number;
  currentValue: number;
  totalGain: number;
  totalGainPercentage: number;
  totalSIPCommitment: number;
  sipCount: number;
  stockCount: number;
} {
  const totalInvested = investments.reduce(
    (sum, inv) => sum + inv.totalInvested,
    0
  );
  const currentValue = investments.reduce(
    (sum, inv) => sum + inv.currentValue,
    0
  );
  const totalGain = currentValue - totalInvested;
  const totalGainPercentage = calculateSimpleReturn(
    totalInvested,
    currentValue
  );

  const totalSIPCommitment = investments
    .filter((inv) => inv.isSIP && inv.sipDetails?.isActive)
    .reduce((sum, inv) => sum + (inv.sipDetails?.monthlyAmount || 0), 0);

  const sipCount = investments.filter((inv) => inv.isSIP).length;
  const stockCount = investments.filter((inv) => !inv.isSIP).length;

  return {
    totalInvested,
    currentValue,
    totalGain,
    totalGainPercentage,
    totalSIPCommitment,
    sipCount,
    stockCount,
  };
}

// Format currency for display
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format percentage
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(decimals)}%`;
}

// Calculate next SIP installment date
export function calculateNextSIPDate(sipDetails: {
  installmentDay: number;
  isActive: boolean;
}): Date | null {
  if (!sipDetails.isActive) return null;

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const installmentDay = sipDetails.installmentDay;

  // Try current month first
  let nextDate = new Date(currentYear, currentMonth, installmentDay);

  // If the date has passed this month, move to next month
  if (nextDate <= today) {
    nextDate = new Date(currentYear, currentMonth + 1, installmentDay);
  }

  return nextDate;
}
