import {
  Investment,
  InvestmentFormData,
  InvestmentTransaction,
} from "../types/investment";
import { storage } from "../utils/storage";

class InvestmentService {
  private async getInvestments(): Promise<Investment[]> {
    const investments = await storage.investments.get();
    return (investments as Investment[]) || [];
  }

  async getAllInvestments(): Promise<Investment[]> {
    return this.getInvestments();
  }

  async getInvestmentById(id: string): Promise<Investment | null> {
    const investments = await this.getInvestments();
    return investments.find((inv) => inv.id === id) || null;
  }

  async addInvestment(data: InvestmentFormData): Promise<Investment> {
    const investments = await this.getInvestments();

    const units = parseFloat(data.units);
    const pricePerUnit = parseFloat(data.pricePerUnit);
    const totalAmount = units * pricePerUnit;

    const transaction: InvestmentTransaction = {
      id: Date.now().toString(),
      investmentId: "", // Will be set after creating investment
      type: "buy",
      units,
      pricePerUnit,
      totalAmount,
      date: data.date.toISOString(),
      createdAt: new Date().toISOString(),
    };

    const newInvestment: Investment = {
      id: (Date.now() + 1).toString(),
      type: data.type,
      name: data.name,
      symbol: data.symbol,
      totalInvested: totalAmount,
      currentValue: totalAmount,
      units,
      averagePrice: pricePerUnit,
      currentPrice: pricePerUnit,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      transactions: [
        { ...transaction, investmentId: (Date.now() + 1).toString() },
      ],
    };

    investments.push(newInvestment);
    await storage.investments.set(investments);

    return newInvestment;
  }

  async updateInvestmentPrice(
    id: string,
    newPrice: number
  ): Promise<Investment | null> {
    const investments = await this.getInvestments();
    const index = investments.findIndex((inv) => inv.id === id);

    if (index === -1) return null;

    investments[index] = {
      ...investments[index],
      currentPrice: newPrice,
      currentValue: investments[index].units * newPrice,
      updatedAt: new Date().toISOString(),
    };

    await storage.investments.set(investments);
    return investments[index];
  }

  async addTransaction(
    investmentId: string,
    type: "buy" | "sell",
    units: number,
    pricePerUnit: number,
    date: Date
  ): Promise<Investment | null> {
    const investments = await this.getInvestments();
    const index = investments.findIndex((inv) => inv.id === investmentId);

    if (index === -1) return null;

    const totalAmount = units * pricePerUnit;
    const transaction: InvestmentTransaction = {
      id: Date.now().toString(),
      investmentId,
      type,
      units,
      pricePerUnit,
      totalAmount,
      date: date.toISOString(),
      createdAt: new Date().toISOString(),
    };

    const investment = investments[index];
    investment.transactions.push(transaction);

    // Recalculate investment values
    if (type === "buy") {
      investment.totalInvested += totalAmount;
      investment.units += units;
    } else {
      investment.units -= units;
    }

    // Recalculate average price
    const totalBought = investment.transactions
      .filter((t) => t.type === "buy")
      .reduce((sum, t) => sum + t.totalAmount, 0);
    const totalUnitsBought = investment.transactions
      .filter((t) => t.type === "buy")
      .reduce((sum, t) => sum + t.units, 0);

    investment.averagePrice =
      totalUnitsBought > 0 ? totalBought / totalUnitsBought : 0;
    investment.currentValue = investment.units * investment.currentPrice;
    investment.updatedAt = new Date().toISOString();

    await storage.investments.set(investments);
    return investment;
  }

  async deleteInvestment(id: string): Promise<boolean> {
    const investments = await this.getInvestments();
    const filteredInvestments = investments.filter((inv) => inv.id !== id);

    if (filteredInvestments.length === investments.length) return false;

    await storage.investments.set(filteredInvestments);
    return true;
  }
}

export const investmentService = new InvestmentService();
