/**
 * Example: How to add an existing SIP with historical data
 *
 * Scenario: You started a SIP in HDFC Balanced Advantage Fund in January 2024
 * Monthly investment: ₹2,500 on 10th of each month
 * You want to track it from the beginning with all past installments
 */

import { useInvestmentStore } from "../store/investmentStore";

export async function addExistingSIPExample() {
  const store = useInvestmentStore.getState();

  // Step 1: Add the investment (with total current holdings)
  const investmentData = {
    type: "sip" as const,
    name: "HDFC Balanced Advantage Fund",
    symbol: undefined, // Optional for mutual funds
    units: "185.42", // Total units you currently hold (from statement)
    pricePerUnit: "135.50", // Current NAV
    date: new Date("2024-01-10"), // SIP start date
  };

  await store.addInvestment(investmentData);

  // Get the newly created investment ID
  const investments = store.investments;
  const newInvestment = investments[investments.length - 1];
  const investmentId = newInvestment.id;

  // Step 2: Mark it as SIP and add SIP details
  // (Note: You'll need to extend the service to support this, or do it manually)

  // Step 3: Add historical transactions (one for each monthly installment)
  // Data from your mutual fund statement:
  const historicalInstallments = [
    { date: "2024-01-10", nav: 120.0, amount: 2500 },
    { date: "2024-02-10", nav: 118.0, amount: 2500 },
    { date: "2024-03-10", nav: 125.0, amount: 2500 },
    { date: "2024-04-10", nav: 128.0, amount: 2500 },
    { date: "2024-05-10", nav: 122.0, amount: 2500 },
    { date: "2024-06-10", nav: 130.0, amount: 2500 },
    { date: "2024-07-10", nav: 132.0, amount: 2500 },
    { date: "2024-08-10", nav: 129.0, amount: 2500 },
    { date: "2024-09-10", nav: 135.5, amount: 2500 },
  ];

  // Add each historical transaction
  for (const installment of historicalInstallments) {
    const units = installment.amount / installment.nav;
    await store.addTransaction(
      investmentId,
      "buy",
      units,
      installment.nav,
      new Date(installment.date)
    );
  }

  console.log("SIP with historical data added successfully!");

  // Step 4: Get analytics to see the results
  const analytics = store.getInvestmentAnalytics(investmentId);
  console.log("Investment Analytics:", analytics);
  /**
   * Output will be:
   * {
   *   absoluteReturn: 2624,
   *   absoluteReturnPercentage: 11.66,
   *   xirr: 14.2,
   *   durationMonths: 9,
   *   averagePurchasePrice: 121.30,
   *   currentPrice: 135.50,
   *   totalUnits: 185.42,
   *   rupeeCostAveragingBenefit: 450.25
   * }
   */
}

/**
 * Example: Add a new monthly SIP installment
 */
export async function addMonthlyInstallmentExample(investmentId: string) {
  const store = useInvestmentStore.getState();

  // On 10th of October, add new installment
  // Check your mutual fund app for current NAV
  const currentNAV = 137.25;
  const monthlyAmount = 2500;

  await store.addSIPInstallment(investmentId, monthlyAmount, currentNAV);

  console.log("New installment added!");

  // Check updated analytics
  const analytics = store.getInvestmentAnalytics(investmentId);
  console.log("Updated Analytics:", analytics);
}

/**
 * Example: View portfolio summary
 */
export function viewPortfolioSummaryExample() {
  const store = useInvestmentStore.getState();
  const summary = store.getPortfolioSummary();

  console.log("Portfolio Summary:", summary);
  /**
   * Output:
   * {
   *   totalInvested: 45000,
   *   currentValue: 52340,
   *   totalGain: 7340,
   *   totalGainPercentage: 16.31,
   *   totalSIPCommitment: 2500, // Monthly
   *   sipCount: 2,
   *   stockCount: 3
   * }
   */
}

/**
 * Example: Add a regular stock investment (non-SIP)
 */
export async function addStockInvestmentExample() {
  const store = useInvestmentStore.getState();

  const stockData = {
    type: "stock" as const,
    name: "Reliance Industries",
    symbol: "RELIANCE",
    units: "50", // Shares bought
    pricePerUnit: "2450.00", // Price per share
    date: new Date("2024-06-15"),
  };

  await store.addInvestment(stockData);

  console.log("Stock investment added!");
}

/**
 * Example: Update current price for any investment
 */
export async function updatePriceExample(investmentId: string) {
  const store = useInvestmentStore.getState();

  // Check today's NAV/stock price
  const newPrice = 139.75;

  await store.updateInvestmentPrice(investmentId, newPrice);

  console.log("Price updated!");

  // Analytics will automatically recalculate
  const analytics = store.getInvestmentAnalytics(investmentId);
  console.log("New Analytics:", analytics);
}

/**
 * Quick Reference: Where to get data for manual entry
 *
 * 1. **Mutual Fund Statement**:
 *    - Login to fund house website (HDFC MF, ICICI Prudential, etc.)
 *    - Download statement (usually PDF)
 *    - Look for: Purchase date, Units allotted, NAV, Amount invested
 *
 * 2. **App/Website**:
 *    - Most fund houses have apps
 *    - Show all transactions with dates and NAVs
 *    - Can see current holdings and NAV
 *
 * 3. **Email**:
 *    - You receive email after each SIP installment
 *    - Contains: Date, Amount, NAV, Units
 *
 * 4. **Current NAV**:
 *    - Check on AMFI website: www.amfiindia.com
 *    - Or fund house website
 *    - Or use apps like Groww, Kuvera (just for checking NAV)
 */
