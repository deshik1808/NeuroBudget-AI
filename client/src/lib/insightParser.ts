import type { InsightCard } from "@/types/insights";
import type { SummaryInput } from "./prompts";

/**
 * Remove emojis from string to prevent layout breaks
 */
function stripEmojis(str: string): string {
  // Remove emojis and other pictographic characters
  // Using surrogate pair ranges for better compatibility
  return str
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '') // Surrogate pairs (most emojis)
    .replace(/[\u2600-\u27BF]/g, '') // Misc symbols
    .replace(/[\uFE00-\uFE0F]/g, '') // Variation selectors
    .trim();
}

/**
 * Sanitize and clamp string to max length
 * Strips emojis to prevent layout issues
 */
function sanitizeString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  const stripped = stripEmojis(value);
  return stripped.slice(0, maxLength).trim();
}

/**
 * Validate and sanitize a single card
 */
function sanitizeCard(raw: any): InsightCard | null {
  if (!raw || typeof raw !== "object") return null;

  const validTypes = ["insight", "forecast", "suggestion", "subscription"];
  const validSeverities = ["info", "warning", "success"];

  const type = validTypes.includes(raw.type) ? raw.type : "insight";
  const title = sanitizeString(raw.title, 50);
  const text = sanitizeString(raw.text, 150);
  const severity = validSeverities.includes(raw.severity) ? raw.severity : "info";

  // Title and text are required
  if (!title || !text) return null;

  const card: InsightCard = { type, title, text, severity };

  // Add optional CTA if valid
  if (raw.cta && typeof raw.cta === "object" && raw.cta.label && raw.cta.action) {
    card.cta = {
      label: sanitizeString(raw.cta.label, 30),
      action: sanitizeString(raw.cta.action, 50),
    };
  }

  return card;
}

/**
 * Extract JSON array from markdown code blocks or raw text
 */
function extractJSON(raw: string): any[] | null {
  // Try direct parse first
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Continue to regex extraction
  }

  // Try to extract from markdown code block: ```json\n[...]\n```
  const codeBlockMatch = raw.match(/```(?:json)?\s*(\[[\s\S]*?\])\s*```/);
  if (codeBlockMatch) {
    try {
      const parsed = JSON.parse(codeBlockMatch[1]);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Continue to next attempt
    }
  }

  // Try to find any JSON array in the text
  const arrayMatch = raw.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    try {
      const parsed = JSON.parse(arrayMatch[0]);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Failed all attempts
    }
  }

  return null;
}

/**
 * Synthesize a forecast card from summary data
 */
function synthesizeForecastCard(summary: SummaryInput): InsightCard {
  const projectedSpending = summary.burnRate * (summary.daysLeft + 1); // +1 for today
  const totalProjected = summary.totalExpenses + projectedSpending;
  const willOverspend = totalProjected > summary.totalBudget;

  if (willOverspend) {
    const overage = totalProjected - summary.totalBudget;
    return {
      type: "forecast",
      title: "Budget Alert",
      text: `At current spending rate, you'll exceed budget by ₹${overage.toFixed(0)} by month end.`,
      severity: "warning",
    };
  }

  return {
    type: "forecast",
    title: "On Track",
    text: `Current burn rate: ₹${summary.burnRate.toFixed(0)}/day. Projected to stay within budget with ₹${(summary.totalBudget - totalProjected).toFixed(0)} buffer.`,
    severity: "success",
  };
}

/**
 * Synthesize a subscription card from summary data
 */
function synthesizeSubscriptionCard(summary: SummaryInput): InsightCard | null {
  if (summary.upcomingSubscriptions.length === 0) return null;

  const nextSub = summary.upcomingSubscriptions[0];
  const totalUpcoming = summary.upcomingSubscriptions.reduce((sum, s) => sum + s.amount, 0);

  if (summary.upcomingSubscriptions.length === 1) {
    return {
      type: "subscription",
      title: "Upcoming Charge",
      text: `${nextSub.name} subscription (₹${nextSub.amount}) due on ${nextSub.nextDue}.`,
      severity: "info",
    };
  }

  return {
    type: "subscription",
    title: "Subscription Renewals",
    text: `${summary.upcomingSubscriptions.length} subscriptions renewing soon (₹${totalUpcoming.toFixed(0)} total).`,
    severity: "info",
  };
}

/**
 * Parse and validate AI response into InsightCard array
 * 
 * @param raw - Raw AI response (could be JSON, markdown, or mixed)
 * @param summary - Financial summary data for fallback card synthesis
 * @returns Array of exactly 5 validated InsightCard objects
 */
export function parseCards(raw: string, summary: SummaryInput): InsightCard[] {
  const extracted = extractJSON(raw);
  
  if (!extracted) {
    console.warn("Failed to extract JSON from AI response, using fallback cards");
    return getFallbackCards(summary);
  }

  // Sanitize and validate each card
  const validCards = extracted
    .map(sanitizeCard)
    .filter((card): card is InsightCard => card !== null);

  if (validCards.length === 0) {
    console.warn("No valid cards after sanitization, using fallback cards");
    return getFallbackCards(summary);
  }

  // Ensure we have required card types
  const hasForecast = validCards.some(c => c.type === "forecast");
  const hasSubscription = validCards.some(c => c.type === "subscription");

  // Add missing required cards
  const cards = [...validCards];

  if (!hasForecast) {
    cards.push(synthesizeForecastCard(summary));
  }

  if (!hasSubscription && summary.upcomingSubscriptions.length > 0) {
    const subCard = synthesizeSubscriptionCard(summary);
    if (subCard) cards.push(subCard);
  }

  // Ensure exactly 5 cards
  if (cards.length < 5) {
    // Pad with additional insights
    cards.push(...getFallbackCards(summary).slice(0, 5 - cards.length));
  } else if (cards.length > 5) {
    // Trim to 5, keeping required types
    const forecast = cards.find(c => c.type === "forecast");
    const subscription = cards.find(c => c.type === "subscription");
    const others = cards.filter(c => c.type !== "forecast" && c.type !== "subscription");

    const final: InsightCard[] = [];
    if (forecast) final.push(forecast);
    if (subscription) final.push(subscription);
    final.push(...others.slice(0, 5 - final.length));
    return final;
  }

  return cards.slice(0, 5);
}

/**
 * Generate fallback cards when AI response is invalid
 */
function getFallbackCards(summary: SummaryInput): InsightCard[] {
  const cards: InsightCard[] = [];

  // 1. Budget status
  const budgetPercentage = (summary.totalExpenses / summary.totalBudget) * 100;
  if (budgetPercentage > 100) {
    cards.push({
      type: "insight",
      title: "Over Budget",
      text: `You've spent ${budgetPercentage.toFixed(0)}% of your monthly budget. Consider reducing expenses in overspent categories.`,
      severity: "warning",
    });
  } else if (budgetPercentage > 80) {
    cards.push({
      type: "insight",
      title: "Watch Your Spending",
      text: `You've used ${budgetPercentage.toFixed(0)}% of budget with ${summary.daysLeft} days left. Stay mindful of expenses.`,
      severity: "warning",
    });
  } else {
    cards.push({
      type: "insight",
      title: "Staying on Track",
      text: `Great job! You've used ${budgetPercentage.toFixed(0)}% of budget. Keep it up!`,
      severity: "success",
    });
  }

  // 2. Forecast
  cards.push(synthesizeForecastCard(summary));

  // 3. Top spending category
  if (summary.topCategories.length > 0) {
    const top = summary.topCategories[0];
    cards.push({
      type: "suggestion",
      title: `${top.category} Spending`,
      text: `Your highest expense is ${top.category} at ₹${top.spent.toFixed(0)} (${top.percentUsed.toFixed(0)}% of limit).`,
      severity: top.percentUsed > 100 ? "warning" : "info",
    });
  }

  // 4. Subscription reminder
  const subCard = synthesizeSubscriptionCard(summary);
  if (subCard) {
    cards.push(subCard);
  } else {
    cards.push({
      type: "suggestion",
      title: "Save More",
      text: `You have ₹${summary.balance.toFixed(0)} left this month. Consider saving or investing it.`,
      severity: "info",
    });
  }

  // 5. Overspending alert or positive reinforcement
  if (summary.overspentCategories.length > 0) {
    const cat = summary.overspentCategories[0];
    const overage = cat.spent - cat.limit;
    cards.push({
      type: "suggestion",
      title: "Category Alert",
      text: `${cat.category} is over budget by ₹${overage.toFixed(0)}. Try to reduce spending here.`,
      severity: "warning",
    });
  } else {
    cards.push({
      type: "insight",
      title: "Good Financial Health",
      text: `All categories within budget. Your daily burn rate is ₹${summary.burnRate.toFixed(0)}.`,
      severity: "success",
    });
  }

  return cards.slice(0, 5);
}
