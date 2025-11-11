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

export async function createTransaction(transaction: InsertTransaction) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("transactions")
    .insert([{ ...transaction, user_id: user.id }])
    .select()
    .single();

  if (error) throw error;
  return data as Transaction;
}

export async function updateTransaction(id: string, updates: Partial<InsertTransaction>) {
  const { data, error } = await supabase
    .from("transactions")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as Transaction;
}

export async function deleteTransaction(id: string) {
  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id);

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

  const { data, error } = await supabase
    .from("budgets")
    .insert([{ 
      ...budget,
      user_id: user.id,
      category_limits: categoryLimitsJson,
      total_budget: budget.totalBudget?.toString() || "0"
    }])
    .select()
    .single();

  if (error) throw error;
  return data as Budget;
}

export async function updateBudget(id: string, updates: Partial<InsertBudget>) {
  const updateData: any = { ...updates };
  
  if (updates.categoryLimits !== undefined) {
    updateData.category_limits = typeof updates.categoryLimits === 'string'
      ? updates.categoryLimits
      : JSON.stringify(updates.categoryLimits);
    delete updateData.categoryLimits;
  }
  
  if (updates.totalBudget !== undefined) {
    updateData.total_budget = updates.totalBudget.toString();
    delete updateData.totalBudget;
  }

  const { data, error } = await supabase
    .from("budgets")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as Budget;
}

export async function deleteBudget(id: string) {
  const { error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", id);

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
  const { error } = await supabase
    .from("subscriptions")
    .delete()
    .eq("id", id);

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

  const { data: transactions, error: transError } = await supabase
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
