import { Income, IncomeFormData } from "../types/income";
import { storage } from "../utils/storage";

class IncomeService {
  private async getIncome(): Promise<Income[]> {
    const income = await storage.income.get();
    return (income as Income[]) || [];
  }

  async getAllIncome(): Promise<Income[]> {
    return this.getIncome();
  }

  async getIncomeById(id: string): Promise<Income | null> {
    const income = await this.getIncome();
    return income.find((inc) => inc.id === id) || null;
  }

  async addIncome(data: IncomeFormData): Promise<Income> {
    const income = await this.getIncome();

    const newIncome: Income = {
      id: Date.now().toString(),
      amount: parseFloat(data.amount),
      source: data.source,
      description: data.description,
      date: data.date.toISOString(),
      isRecurring: data.isRecurring,
      recurringDay: data.recurringDay,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    income.push(newIncome);
    await storage.income.set(income);

    return newIncome;
  }

  async updateIncome(
    id: string,
    data: Partial<IncomeFormData>
  ): Promise<Income | null> {
    const income = await this.getIncome();
    const index = income.findIndex((inc) => inc.id === id);

    if (index === -1) return null;

    income[index] = {
      ...income[index],
      ...(data.amount && { amount: parseFloat(data.amount) }),
      ...(data.source && { source: data.source }),
      ...(data.description && { description: data.description }),
      ...(data.date && { date: data.date.toISOString() }),
      ...(data.isRecurring !== undefined && { isRecurring: data.isRecurring }),
      ...(data.recurringDay && { recurringDay: data.recurringDay }),
      updatedAt: new Date().toISOString(),
    };

    await storage.income.set(income);
    return income[index];
  }

  async deleteIncome(id: string): Promise<boolean> {
    const income = await this.getIncome();
    const filteredIncome = income.filter((inc) => inc.id !== id);

    if (filteredIncome.length === income.length) return false;

    await storage.income.set(filteredIncome);
    return true;
  }

  async getIncomeByDateRange(start: Date, end: Date): Promise<Income[]> {
    const income = await this.getIncome();
    return income.filter((inc) => {
      const incomeDate = new Date(inc.date);
      return incomeDate >= start && incomeDate <= end;
    });
  }
}

export const incomeService = new IncomeService();
