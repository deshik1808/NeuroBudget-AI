import { supabase } from "./supabase";
import type { InsertTransaction, Transaction, InsertBudget, Budget, InsertSubscription, Subscription } from "@shared/schema";

export async function getTransactionsByDateRange(startDate: string, endDate: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", user.id)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: false });

  if (error) throw error;
  
  // Transform snake_case to camelCase
  return (data || []).map(t => ({
    ...t,
    userId: t.user_id,
    createdAt: t.created_at,
  })) as Transaction[];
}

/**
 * Export transactions for a date range with pagination support.
 * Fetches all transactions in batches to handle large datasets efficiently.
 * Returns only the fields needed for CSV export.
 */
export async function exportTransactionsByDateRange(
  startDate: string, 
  endDate: string
): Promise<Pick<Transaction, 'date' | 'type' | 'category' | 'amount' | 'note'>[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const BATCH_SIZE = 1000;
  const allTransactions: Pick<Transaction, 'date' | 'type' | 'category' | 'amount' | 'note'>[] = [];
  let offset = 0;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await supabase
      .from("transactions")
      .select("date, type, category, amount, note")
      .eq("user_id", user.id)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: true })
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) throw error;

    if (data && data.length > 0) {
      // Push batch directly (more efficient than spreading for large datasets)
      allTransactions.push(...data);
      offset += BATCH_SIZE;
      hasMore = data.length === BATCH_SIZE;
    } else {
      hasMore = false;
    }
  }

  return allTransactions;
}

export async function createTransaction(transaction: InsertTransaction) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Transform camelCase to snake_case for Supabase
  const dbData: any = {
    type: transaction.type,
    amount: transaction.amount,
    category: transaction.category,
    date: transaction.date,
    note: transaction.note,
    user_id: user.id,
  };

  const { data, error } = await supabase
    .from("transactions")
    .insert([dbData])
    .select()
    .single();

  if (error) throw error;
  
  // Transform response back to camelCase
  return {
    ...data,
    userId: data.user_id,
    createdAt: data.created_at,
  } as Transaction;
}

export async function updateTransaction(id: string, updates: Partial<InsertTransaction>) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Transform camelCase to snake_case for Supabase
  const dbUpdates: any = {};
  
  if (updates.type !== undefined) dbUpdates.type = updates.type;
  if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
  if (updates.category !== undefined) dbUpdates.category = updates.category;
  if (updates.date !== undefined) dbUpdates.date = updates.date;
  if (updates.note !== undefined) dbUpdates.note = updates.note;

  const { data, error } = await supabase
    .from("transactions")
    .update(dbUpdates)
    .eq("id", id)
    .eq("user_id", user.id) // Security: Ensure user owns this transaction
    .select()
    .single();

  if (error) throw error;
  
  // Transform response back to camelCase
  return {
    ...data,
    userId: data.user_id,
    createdAt: data.created_at,
  } as Transaction;
}

export async function deleteTransaction(id: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id); // Security: Ensure user owns this transaction

  if (error) throw error;
  return true;
}

export async function getBudgetsByMonth(month: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("budgets")
    .select("*")
    .eq("user_id", user.id)
    .eq("month", month);

  if (error) throw error;
  
  // Transform snake_case to camelCase and parse JSON
  return (data || []).map(b => ({
    ...b,
    userId: b.user_id,
    totalBudget: b.total_budget,
    categoryLimits: b.category_limits,
    createdAt: b.created_at,
  })) as Budget[];
}

export async function createBudget(budget: InsertBudget) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const categoryLimitsJson = typeof budget.categoryLimits === 'string' 
    ? budget.categoryLimits 
    : JSON.stringify(budget.categoryLimits || {});

  // Transform camelCase to snake_case for Supabase
  const dbData: any = {
    month: budget.month,
    total_budget: budget.totalBudget?.toString() || "0",
    category_limits: categoryLimitsJson,
    user_id: user.id,
  };

  const { data, error } = await supabase
    .from("budgets")
    .insert([dbData])
    .select()
    .single();

  if (error) throw error;
  
  // Transform response back to camelCase
  return {
    ...data,
    userId: data.user_id,
    totalBudget: data.total_budget,
    categoryLimits: data.category_limits,
    createdAt: data.created_at,
  } as Budget;
}

export async function updateBudget(id: string, updates: Partial<InsertBudget>) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Transform camelCase to snake_case for Supabase
  const dbUpdates: any = {};
  
  if (updates.month !== undefined) dbUpdates.month = updates.month;
  
  if (updates.totalBudget !== undefined) {
    dbUpdates.total_budget = updates.totalBudget.toString();
  }
  
  if (updates.categoryLimits !== undefined) {
    dbUpdates.category_limits = typeof updates.categoryLimits === 'string'
      ? updates.categoryLimits
      : JSON.stringify(updates.categoryLimits);
  }

  const { data, error } = await supabase
    .from("budgets")
    .update(dbUpdates)
    .eq("id", id)
    .eq("user_id", user.id) // Security: Ensure user owns this budget
    .select()
    .single();

  if (error) throw error;
  
  // Transform response back to camelCase
  return {
    ...data,
    userId: data.user_id,
    totalBudget: data.total_budget,
    categoryLimits: data.category_limits,
    createdAt: data.created_at,
  } as Budget;
}

export async function deleteBudget(id: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id); // Security: Ensure user owns this budget

  if (error) throw error;
  return true;
}

export async function getSubscriptions() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .eq("active", true)
    .order("next_due", { ascending: true });

  if (error) throw error;
  
  // Transform snake_case to camelCase
  return (data || []).map(s => ({
    ...s,
    userId: s.user_id,
    nextDue: s.next_due,
    createdAt: s.created_at,
  })) as Subscription[];
}

export async function createSubscription(subscription: InsertSubscription) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Transform camelCase to snake_case for Supabase
  const dbData: any = {
    name: subscription.name,
    amount: subscription.amount,
    frequency: subscription.frequency,
    next_due: subscription.nextDue,
    note: subscription.note,
    active: subscription.active,
    user_id: user.id,
  };

  const { data, error } = await supabase
    .from("subscriptions")
    .insert([dbData])
    .select()
    .single();

  if (error) throw error;
  
  // Transform response back to camelCase
  return {
    ...data,
    userId: data.user_id,
    nextDue: data.next_due,
    createdAt: data.created_at,
  } as Subscription;
}

export async function updateSubscription(id: string, updates: Partial<InsertSubscription>) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Transform camelCase to snake_case for Supabase
  const dbUpdates: any = {};
  
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
  if (updates.frequency !== undefined) dbUpdates.frequency = updates.frequency;
  if (updates.nextDue !== undefined) dbUpdates.next_due = updates.nextDue;
  if (updates.note !== undefined) dbUpdates.note = updates.note;
  if (updates.active !== undefined) dbUpdates.active = updates.active;

  const { data, error } = await supabase
    .from("subscriptions")
    .update(dbUpdates)
    .eq("id", id)
    .eq("user_id", user.id) // Security: Ensure user owns this subscription
    .select()
    .single();

  if (error) throw error;
  
  // Transform response back to camelCase
  return {
    ...data,
    userId: data.user_id,
    nextDue: data.next_due,
    createdAt: data.created_at,
  } as Subscription;
}

export async function deleteSubscription(id: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("subscriptions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id); // Security: Ensure user owns this subscription

  if (error) throw error;
  return true;
}

export async function getDashboardMetrics(month: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const [year, monthNum] = month.split("-");
  const startDate = `${year}-${monthNum}-01`;
  const lastDay = new Date(parseInt(year), parseInt(monthNum), 0).getDate();
  const endDate = `${year}-${monthNum}-${String(lastDay).padStart(2, "0")}`;

  const { data: transactions, error: transError} = await supabase
    .from("transactions")
    .select("type, amount")
    .eq("user_id", user.id)
    .gte("date", startDate)
    .lte("date", endDate);

  if (transError) throw transError;

  const income = transactions
    ?.filter((t) => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  const expenses = transactions
    ?.filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  const { data: budgets, error: budgetError } = await supabase
    .from("budgets")
    .select("total_budget")
    .eq("user_id", user.id)
    .eq("month", month);

  if (budgetError) throw budgetError;

  const totalBudget = budgets
    ?.reduce((sum, b) => sum + parseFloat(b.total_budget || "0"), 0) || 0;

  return {
    income,
    expenses,
    balance: income - expenses,
    remaining: totalBudget - expenses,
  };
}

// Categories
export async function getCategories(type?: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Fetch both user-specific categories AND default categories
  // Default categories have user_id = '00000000-0000-0000-0000-000000000000'
  let query = supabase
    .from("categories")
    .select("*")
    .in("user_id", [user.id, '00000000-0000-0000-0000-000000000000']);

  if (type) {
    query = query.eq("type", type);
  }

  const { data, error } = await query.order("name");

  if (error) throw error;
  
  // Transform response back to camelCase
  return (data || []).map(cat => ({
    ...cat,
    userId: cat.user_id,
    isDefault: cat.is_default,
    createdAt: cat.created_at,
  }));
}

export async function createCategory(category: { name: string; type: string; color?: string }) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const dbData = {
    name: category.name,
    type: category.type,
    color: category.color || "#3b82f6",
    is_default: false,
    user_id: user.id,
  };

  const { data, error } = await supabase
    .from("categories")
    .insert([dbData])
    .select()
    .single();

  if (error) throw error;
  
  return {
    ...data,
    userId: data.user_id,
    isDefault: data.is_default,
    createdAt: data.created_at,
  };
}

export async function updateCategory(id: string, updates: { name?: string; color?: string }) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const dbUpdates: any = {};
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.color !== undefined) dbUpdates.color = updates.color;

  const { data, error } = await supabase
    .from("categories")
    .update(dbUpdates)
    .eq("id", id)
    .eq("user_id", user.id) // Security: Ensure user owns this category
    .select()
    .single();

  if (error) throw error;
  
  return {
    ...data,
    userId: data.user_id,
    isDefault: data.is_default,
    createdAt: data.created_at,
  };
}

export async function deleteCategory(id: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id); // Security: Ensure user owns this category

  if (error) throw error;
  return true;
}
