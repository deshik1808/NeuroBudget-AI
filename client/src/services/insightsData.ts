import { supabase } from "@/lib/supabase";
import type { Transaction, Budget, Subscription } from "@shared/schema";
import type { SummaryInput } from "@/lib/prompts";

export function firstDayOfMonth(yearMonth: string): string {
  return `${yearMonth}-01`;
}

export function lastDayOfMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split("-").map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  return `${yearMonth}-${String(lastDay).padStart(2, "0")}`;
}

function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + "T00:00:00");
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface InsightsParams {
  userId?: string;
  yearMonth: string;
}

export async function getInsightsSummary(params: InsightsParams): Promise<SummaryInput> {
  const { yearMonth } = params;
  
  // Use provided userId or get authenticated user
  let userId = params.userId;
  
  if (!userId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    userId = user.id;
  }

  // Calculate date ranges
  const currentMonthStart = firstDayOfMonth(yearMonth);
  const currentMonthEnd = lastDayOfMonth(yearMonth);
  const last90DaysStart = addDays(currentMonthEnd, -90);
  
  // For subscriptions: use today as lower bound, next 30 days as upper bound
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const next30DaysEnd = addDays(todayStr, 30);

  // Query transactions from last 90 days
  const { data: transactions, error: txError } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", userId)
    .gte("date", last90DaysStart)
    .lte("date", currentMonthEnd);

  if (txError) throw txError;

  // Query budget for current month
  const { data: budgets, error: budgetError } = await supabase
    .from("budgets")
    .select("*")
    .eq("user_id", userId)
    .eq("month", yearMonth)
    .limit(1);

  if (budgetError) throw budgetError;

  // Query active subscriptions with next_due in the next 30 days (from today)
  const { data: subscriptions, error: subError } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .eq("active", true)
    .gte("next_due", todayStr)
    .lte("next_due", next30DaysEnd);

  if (subError) throw subError;

  // Transform transactions (snake_case to camelCase)
  const txList: Transaction[] = (transactions || []).map(t => ({
    ...t,
    userId: t.user_id,
    createdAt: t.created_at,
  }));

  // Filter transactions for current month
  const currentMonthTx = txList.filter(
    t => t.date >= currentMonthStart && t.date <= currentMonthEnd
  );

  // Compute totals for current month
  const totalIncome = currentMonthTx
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount as string), 0);

  const totalExpenses = currentMonthTx
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount as string), 0);

  // Get budget data
  const budget = budgets?.[0];
  const totalBudget = budget ? parseFloat(budget.total_budget as string) : 0;
  
  let categoryLimits: Record<string, number> = {};
  if (budget?.category_limits) {
    try {
      const parsed = typeof budget.category_limits === 'string'
        ? JSON.parse(budget.category_limits)
        : budget.category_limits;
      // Normalize keys: trim whitespace and lowercase to match categorySpending
      categoryLimits = Object.fromEntries(
        Object.entries(parsed).map(([k, v]) => [
          k.trim().toLowerCase(),
          parseFloat(v as string)
        ])
      );
    } catch (e) {
      categoryLimits = {};
    }
  }

  // Compute category spending
  const categorySpending: Record<string, number> = {};
  currentMonthTx
    .filter(t => t.type === "expense")
    .forEach(t => {
      // Normalize: trim whitespace and lowercase to match categoryLimits
      const cat = t.category.trim().toLowerCase();
      categorySpending[cat] = (categorySpending[cat] || 0) + parseFloat(t.amount as string);
    });

  // Compute subscription metrics
  const activeSubscriptions = subscriptions || [];
  const subscriptionCount = activeSubscriptions.length;
  const totalSubscriptionCost = activeSubscriptions.reduce(
    (sum, s) => sum + parseFloat(s.amount as string),
    0
  );

  // Calculate balance and remaining budget
  const balance = totalIncome - totalExpenses;
  const remainingBudget = totalBudget - totalExpenses;

  // Calculate days left in the requested month (yearMonth)
  const [year, month] = yearMonth.split("-").map(Number);
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0);
  const totalDaysInMonth = monthEnd.getDate();
  
  // Use today from earlier in the function
  const todayInTargetMonth = today.getFullYear() === year && today.getMonth() === month - 1;
  
  let daysLeft: number;
  let daysElapsed: number;
  
  if (todayInTargetMonth) {
    // Current month: calculate based on actual progress
    const currentDay = today.getDate();
    daysElapsed = currentDay;
    daysLeft = Math.max(0, totalDaysInMonth - currentDay);
  } else if (today > monthEnd) {
    // Past month: all days elapsed, 0 days left
    daysElapsed = totalDaysInMonth;
    daysLeft = 0;
  } else {
    // Future month: 0 days elapsed, all days left
    daysElapsed = 1; // Use 1 to avoid division by zero
    daysLeft = totalDaysInMonth;
  }

  // Calculate burn rate (daily spending average)
  const burnRate = totalExpenses / Math.max(1, daysElapsed);

  // Build category info with percentages
  const categoryInfoList = Object.entries(categorySpending).map(([cat, spent]) => ({
    category: cat,
    spent,
    limit: categoryLimits[cat] || 0,
    percentUsed: categoryLimits[cat] > 0 ? (spent / categoryLimits[cat]) * 100 : 0,
  }));

  // Top categories by spending (limit to 5)
  const topCategories = [...categoryInfoList]
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);

  // Overspent categories (where spent > limit)
  const overspentCategories = categoryInfoList.filter(
    info => info.limit > 0 && info.spent > info.limit
  );

  // Upcoming subscriptions (next 30 days)
  const upcomingSubscriptions = activeSubscriptions.map(s => ({
    name: s.name,
    amount: parseFloat(s.amount as string),
    nextDue: s.next_due,
    frequency: s.frequency,
  }));

  return {
    totalIncome,
    totalExpenses,
    balance,
    totalBudget,
    remainingBudget,
    categorySpending,
    categoryLimits,
    subscriptionCount,
    totalSubscriptionCost,
    month: yearMonth,
    daysLeft,
    burnRate,
    topCategories,
    overspentCategories,
    upcomingSubscriptions,
  };
}
