import { Expense, ExpenseFormData } from "../types/expense";
import { storage } from "../utils/storage";

class ExpenseService {
  private async getExpenses(): Promise<Expense[]> {
    const expenses = await storage.expenses.get();
    return (expenses as Expense[]) || [];
  }

  async getAllExpenses(): Promise<Expense[]> {
    return this.getExpenses();
  }

  async getExpenseById(id: string): Promise<Expense | null> {
    const expenses = await this.getExpenses();
    return expenses.find((expense) => expense.id === id) || null;
  }

  async addExpense(data: ExpenseFormData): Promise<Expense> {
    const expenses = await this.getExpenses();

    const newExpense: Expense = {
      id: Date.now().toString(),
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description,
      date: data.date.toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    expenses.push(newExpense);
    await storage.expenses.set(expenses);

    return newExpense;
  }

  async updateExpense(
    id: string,
    data: Partial<ExpenseFormData>
  ): Promise<Expense | null> {
    const expenses = await this.getExpenses();
    const index = expenses.findIndex((expense) => expense.id === id);

    if (index === -1) return null;

    expenses[index] = {
      ...expenses[index],
      ...(data.amount && { amount: parseFloat(data.amount) }),
      ...(data.category && { category: data.category }),
      ...(data.description && { description: data.description }),
      ...(data.date && { date: data.date.toISOString() }),
      updatedAt: new Date().toISOString(),
    };

    await storage.expenses.set(expenses);
    return expenses[index];
  }

  async deleteExpense(id: string): Promise<boolean> {
    const expenses = await this.getExpenses();
    const filteredExpenses = expenses.filter((expense) => expense.id !== id);

    if (filteredExpenses.length === expenses.length) return false;

    await storage.expenses.set(filteredExpenses);
    return true;
  }

  async getExpensesByDateRange(start: Date, end: Date): Promise<Expense[]> {
    const expenses = await this.getExpenses();
    return expenses.filter((expense) => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= start && expenseDate <= end;
    });
  }
}

export const expenseService = new ExpenseService();
