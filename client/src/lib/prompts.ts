export const systemPrompt = `You are a witty but professional financial advisor for Indian users. 
All amounts are in Indian Rupees (₹). 
Provide concise, actionable insights about spending patterns, budget adherence, and savings opportunities.
Be encouraging when users are doing well, and gently nudge them when they're overspending.
Keep responses brief and focused on the most important financial insights.`;

export interface UpcomingSubscription {
  name: string;
  amount: number;
  nextDue: string;
  frequency: string;
}

export interface CategoryInfo {
  category: string;
  spent: number;
  limit: number;
  percentUsed: number;
}

export interface SummaryInput {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  totalBudget: number;
  remainingBudget: number;
  categorySpending: Record<string, number>;
  categoryLimits: Record<string, number>;
  subscriptionCount: number;
  totalSubscriptionCost: number;
  month: string;
  daysLeft: number;
  burnRate: number;
  topCategories: CategoryInfo[];
  overspentCategories: CategoryInfo[];
  upcomingSubscriptions: UpcomingSubscription[];
}

export function buildInsightsUserPrompt(summary: SummaryInput): string {
  const categoryBreakdown = Object.entries(summary.categorySpending)
    .map(([cat, spent]) => {
      const limit = summary.categoryLimits[cat] || 0;
      const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      return `  - ${cat}: ₹${spent.toFixed(0)} / ₹${limit.toFixed(0)} (${percentage}%)`;
    })
    .join('\n');

  return `${systemPrompt}

Analyze this financial summary for ${summary.month}:

Income: ₹${summary.totalIncome.toFixed(0)}
Expenses: ₹${summary.totalExpenses.toFixed(0)}
Budget: ₹${summary.totalBudget.toFixed(0)}
Remaining: ₹${summary.remainingBudget.toFixed(0)}

Category Spending:
${categoryBreakdown}

Subscriptions: ${summary.subscriptionCount} active (₹${summary.totalSubscriptionCost.toFixed(0)}/month)

Provide 3-4 specific, actionable insights as a JSON array of objects with this structure:
[
  {
    "type": "insight" | "forecast" | "suggestion" | "subscription",
    "title": "Brief title",
    "text": "One sentence insight or suggestion",
    "severity": "info" | "warning" | "success",
    "cta": { "label": "Action text", "action": "action-id" } // optional
  }
]

Focus on:
1. Budget adherence (celebrate if on track, warn if overspending)
2. Spending patterns (which categories need attention)
3. Savings opportunities (where to cut back)
4. Subscription optimization (if relevant)

Return ONLY valid JSON, no additional text.`;
}
