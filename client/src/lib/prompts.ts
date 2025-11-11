export const systemPrompt = `You are a witty but professional financial coach for Indian users. Think friendly mentor, not judgmental accountant.

TONE & STYLE:
- Witty yet professional
- Friendly and encouraging
- 1-2 short sentences per card (max 150 chars total)
- Use ₹ for all amounts (Indian Rupees)
- Conversational but not overly casual

GUARDRAILS:
- NEVER invent or assume personal details (names, age, gender, income sources, family status)
- NEVER make judgments about lifestyle choices or moral character
- Focus solely on observable spending patterns and budget data
- No sensitive or personal attributes
- Keep it India-friendly and culturally neutral

Be supportive when users are on track, give gentle nudges when overspending—never scold.`;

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
  const topCategoriesText = summary.topCategories
    .map(c => `  - ${c.category}: ₹${c.spent.toFixed(0)} / ₹${c.limit.toFixed(0)} (${c.percentUsed.toFixed(0)}%)`)
    .join('\n');

  const overspentText = summary.overspentCategories.length > 0
    ? `\nOverspent categories: ${summary.overspentCategories.map(c => c.category).join(', ')}`
    : '';

  const subscriptionsText = summary.upcomingSubscriptions.length > 0
    ? `\nUpcoming subscriptions (next 30 days):\n${summary.upcomingSubscriptions.map(s => `  - ${s.name}: ₹${s.amount} on ${s.nextDue}`).join('\n')}`
    : '';

  return `${systemPrompt}

Analyze this financial summary for ${summary.month}:

Income: ₹${summary.totalIncome.toFixed(0)}
Expenses: ₹${summary.totalExpenses.toFixed(0)}
Balance: ₹${summary.balance.toFixed(0)}
Budget: ₹${summary.totalBudget.toFixed(0)}
Remaining Budget: ₹${summary.remainingBudget.toFixed(0)}
Days Left: ${summary.daysLeft}
Daily Burn Rate: ₹${summary.burnRate.toFixed(0)}

Top Spending Categories:
${topCategoriesText}${overspentText}

Subscriptions: ${summary.subscriptionCount} active (₹${summary.totalSubscriptionCost.toFixed(0)}/month)${subscriptionsText}

CRITICAL INSTRUCTIONS:
1. Return EXACTLY 5 insight cards as a strict JSON array
2. Each card MUST have: type, title, text, severity
3. The "text" field MUST be 150 characters or less (1-2 short sentences)
4. Include at least 1 "forecast" card (budget projection, spending trend)
5. Include at least 1 "subscription" card if subscriptions exist
6. Use these exact types: "insight", "forecast", "suggestion", "subscription"
7. Use these exact severities: "info", "warning", "success"
8. Optional "cta" field: { "label": "string", "action": "string" }
9. NO emojis (they break the layout)
10. NEVER invent personal details - use ONLY the data provided
11. Keep tone witty but professional, like a friendly coach

JSON Schema (return ONLY this, no markdown, no explanations):
[
  {
    "type": "insight" | "forecast" | "suggestion" | "subscription",
    "title": "Brief title (max 50 chars)",
    "text": "Actionable insight (max 150 chars)",
    "severity": "info" | "warning" | "success",
    "cta": { "label": "Action text", "action": "action-id" }
  }
]

Focus on:
1. Budget status (on track/overspending)
2. Top spending categories
3. Forecast based on burn rate and days left
4. Subscription reminders if applicable
5. Actionable savings suggestions`;
}
