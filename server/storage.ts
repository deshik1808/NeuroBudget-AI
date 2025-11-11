import { 
  type Transaction, 
  type InsertTransaction,
  type Budget,
  type InsertBudget,
  type Subscription,
  type InsertSubscription,
  type Category,
  type InsertCategory,
  transactions,
  budgets,
  subscriptions,
  categories
} from "@shared/schema";
import { db } from "../db";
import { eq, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // Transactions
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactions(startDate?: string, endDate?: string): Promise<Transaction[]>;
  getTransactionById(id: string): Promise<Transaction | undefined>;
  updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<boolean>;

  // Budgets
  createBudget(budget: InsertBudget): Promise<Budget>;
  getBudgets(month?: string): Promise<Budget[]>;
  getBudgetById(id: string): Promise<Budget | undefined>;
  updateBudget(id: string, budget: Partial<InsertBudget>): Promise<Budget | undefined>;
  deleteBudget(id: string): Promise<boolean>;

  // Subscriptions
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  getSubscriptions(): Promise<Subscription[]>;
  getSubscriptionById(id: string): Promise<Subscription | undefined>;
  updateSubscription(id: string, subscription: Partial<InsertSubscription>): Promise<Subscription | undefined>;
  deleteSubscription(id: string): Promise<boolean>;

  // Categories
  createCategory(category: InsertCategory): Promise<Category>;
  getCategories(type?: string): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category | undefined>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Analytics
  getDashboardMetrics(month: string): Promise<{
    income: number;
    expenses: number;
    balance: number;
    remaining: number;
  }>;
}

export class DbStorage implements IStorage {
  // Transactions
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [result] = await db.insert(transactions).values({
      ...transaction,
      amount: transaction.amount.toString(),
    }).returning();
    return result;
  }

  async getTransactions(startDate?: string, endDate?: string): Promise<Transaction[]> {
    if (startDate && endDate) {
      return db.select().from(transactions)
        .where(and(
          gte(transactions.date, startDate),
          lte(transactions.date, endDate)
        ))
        .orderBy(sql`${transactions.date} DESC`);
    }
    return db.select().from(transactions).orderBy(sql`${transactions.date} DESC`);
  }

  async getTransactionById(id: string): Promise<Transaction | undefined> {
    const [result] = await db.select().from(transactions).where(eq(transactions.id, id));
    return result;
  }

  async updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const updateData: any = { ...transaction };
    if (transaction.amount !== undefined) {
      updateData.amount = transaction.amount.toString();
    }
    const [result] = await db.update(transactions)
      .set(updateData)
      .where(eq(transactions.id, id))
      .returning();
    return result;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    const result = await db.delete(transactions).where(eq(transactions.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Budgets
  async createBudget(budget: InsertBudget): Promise<Budget> {
    const [result] = await db.insert(budgets).values({
      ...budget,
      totalBudget: budget.totalBudget.toString(),
      categoryLimits: JSON.stringify(budget.categoryLimits || {}),
    }).returning();
    return result;
  }

  async getBudgets(month?: string): Promise<Budget[]> {
    if (month) {
      return db.select().from(budgets).where(eq(budgets.month, month));
    }
    return db.select().from(budgets);
  }

  async getBudgetById(id: string): Promise<Budget | undefined> {
    const [result] = await db.select().from(budgets).where(eq(budgets.id, id));
    return result;
  }

  async updateBudget(id: string, budget: Partial<InsertBudget>): Promise<Budget | undefined> {
    const updateData: any = { ...budget };
    if (budget.totalBudget !== undefined) {
      updateData.totalBudget = budget.totalBudget.toString();
    }
    if (budget.categoryLimits !== undefined) {
      updateData.categoryLimits = JSON.stringify(budget.categoryLimits);
    }
    const [result] = await db.update(budgets)
      .set(updateData)
      .where(eq(budgets.id, id))
      .returning();
    return result;
  }

  async deleteBudget(id: string): Promise<boolean> {
    const result = await db.delete(budgets).where(eq(budgets.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Subscriptions
  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [result] = await db.insert(subscriptions).values({
      ...subscription,
      amount: subscription.amount.toString(),
    }).returning();
    return result;
  }

  async getSubscriptions(): Promise<Subscription[]> {
    return db.select().from(subscriptions).orderBy(subscriptions.name);
  }

  async getSubscriptionById(id: string): Promise<Subscription | undefined> {
    const [result] = await db.select().from(subscriptions).where(eq(subscriptions.id, id));
    return result;
  }

  async updateSubscription(id: string, subscription: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    const updateData: any = { ...subscription };
    if (subscription.amount !== undefined) {
      updateData.amount = subscription.amount.toString();
    }
    const [result] = await db.update(subscriptions)
      .set(updateData)
      .where(eq(subscriptions.id, id))
      .returning();
    return result;
  }

  async deleteSubscription(id: string): Promise<boolean> {
    const result = await db.delete(subscriptions).where(eq(subscriptions.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Categories
  async createCategory(category: InsertCategory): Promise<Category> {
    const [result] = await db.insert(categories).values(category).returning();
    return result;
  }

  async getCategories(type?: string): Promise<Category[]> {
    if (type) {
      return db.select().from(categories)
        .where(eq(categories.type, type))
        .orderBy(categories.name);
    }
    return db.select().from(categories).orderBy(categories.name);
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    const [result] = await db.select().from(categories).where(eq(categories.id, id));
    return result;
  }

  async updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const [result] = await db.update(categories)
      .set(category)
      .where(eq(categories.id, id))
      .returning();
    return result;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Analytics
  async getDashboardMetrics(month: string): Promise<{
    income: number;
    expenses: number;
    balance: number;
    remaining: number;
  }> {
    // Get start and end date for the month
    const [year, monthNum] = month.split("-");
    const startDate = `${year}-${monthNum}-01`;
    const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0];

    const monthTransactions = await this.getTransactions(startDate, endDate);
    
    let income = 0;
    let expenses = 0;

    monthTransactions.forEach(t => {
      const amount = parseFloat(t.amount);
      if (t.type === "income") {
        income += amount;
      } else {
        expenses += amount;
      }
    });

    const balance = income - expenses;

    // Calculate total budget allocated
    const monthBudgets = await this.getBudgets(month);
    const totalBudget = monthBudgets.reduce((sum, b) => sum + parseFloat(b.totalBudget), 0);
    const remaining = totalBudget - expenses;

    return {
      income,
      expenses,
      balance,
      remaining: remaining > 0 ? remaining : 0,
    };
  }
}

export const storage = new DbStorage();
