import type { InsightCard } from "@/types/insights";
import { getInsightsSummary } from "./insightsData";
import { buildInsightsUserPrompt, systemPrompt } from "@/lib/prompts";
import { generateInsights } from "@/lib/aiClient";
import { parseCards } from "@/lib/insightParser";
import type { SummaryInput } from "@/lib/prompts";
import { supabase } from "@/lib/supabase";

interface CacheEntry {
  result: GetInsightCardsResult;
  timestamp: number;
}

interface GetInsightCardsParams {
  userId?: string;
  yearMonth: string;
}

export interface GetInsightCardsResult {
  cards: InsightCard[];
  isAiFallback: boolean; // true if using fallback cards (no API key or AI failed)
}

// In-memory cache with 10-minute TTL
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Generate fallback cards when API key is missing
 * Returns 3 locally-generated cards from summary data
 */
function generateFallbackCards(summary: SummaryInput): InsightCard[] {
  const cards: InsightCard[] = [];

  // 1. Budget status card
  const budgetPercentage = summary.totalBudget > 0
    ? (summary.totalExpenses / summary.totalBudget) * 100
    : 0;

  if (budgetPercentage > 100) {
    cards.push({
      type: "insight",
      title: "Over Budget",
      text: `You've spent ${budgetPercentage.toFixed(0)}% of your budget. Consider reducing expenses.`,
      severity: "warning",
    });
  } else if (budgetPercentage > 80) {
    cards.push({
      type: "insight",
      title: "Budget Alert",
      text: `${budgetPercentage.toFixed(0)}% of budget used with ${summary.daysLeft} days remaining. Monitor spending closely.`,
      severity: "warning",
    });
  } else {
    cards.push({
      type: "insight",
      title: "On Track",
      text: `Great work! You've used ${budgetPercentage.toFixed(0)}% of budget. Keep up the good habits.`,
      severity: "success",
    });
  }

  // 2. Spending forecast card
  const projectedSpending = summary.burnRate * (summary.daysLeft + 1);
  const totalProjected = summary.totalExpenses + projectedSpending;
  const willOverspend = totalProjected > summary.totalBudget;

  if (willOverspend) {
    const overage = totalProjected - summary.totalBudget;
    cards.push({
      type: "forecast",
      title: "Budget Warning",
      text: `At ₹${summary.burnRate.toFixed(0)}/day, you may exceed budget by ₹${overage.toFixed(0)} this month.`,
      severity: "warning",
    });
  } else {
    cards.push({
      type: "forecast",
      title: "Projected Safe",
      text: `Current pace: ₹${summary.burnRate.toFixed(0)}/day. Expected to finish ₹${(summary.totalBudget - totalProjected).toFixed(0)} under budget.`,
      severity: "success",
    });
  }

  // 3. Top category or subscription card
  if (summary.upcomingSubscriptions.length > 0) {
    const nextSub = summary.upcomingSubscriptions[0];
    cards.push({
      type: "subscription",
      title: "Upcoming Renewal",
      text: `${nextSub.name} (₹${nextSub.amount}) renews on ${nextSub.nextDue}.`,
      severity: "info",
    });
  } else if (summary.topCategories.length > 0) {
    const top = summary.topCategories[0];
    const status = top.percentUsed > 100 ? "over" : "at";
    cards.push({
      type: "suggestion",
      title: `${top.category} Spending`,
      text: `Your top expense is ${top.category} ${status} ${top.percentUsed.toFixed(0)}% of limit (₹${top.spent.toFixed(0)}).`,
      severity: top.percentUsed > 100 ? "warning" : "info",
    });
  } else {
    cards.push({
      type: "insight",
      title: "Financial Summary",
      text: `Balance: ₹${summary.balance.toFixed(0)}. ${summary.subscriptionCount} active subscriptions.`,
      severity: "info",
    });
  }

  return cards;
}

/**
 * Get insight cards for a user and month with caching
 * 
 * @param params - userId (optional, uses authenticated user) and yearMonth (YYYY-MM)
 * @returns Object with cards array and isAiFallback flag
 * 
 * @example
 * const { cards, isAiFallback } = await getInsightCards({ yearMonth: "2025-11" });
 */
export async function getInsightCards(params: GetInsightCardsParams): Promise<GetInsightCardsResult> {
  const { yearMonth } = params;

  // Use provided userId or get authenticated user
  let userId = params.userId;
  
  if (!userId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error("Not authenticated");
    }
    userId = user.id;
  }

  // Build cache key
  const cacheKey = `insights:${userId}:${yearMonth}`;

  // Check cache
  const cached = cache.get(cacheKey);
  const now = Date.now();

  if (cached && (now - cached.timestamp) < CACHE_TTL_MS) {
    console.log(`[Insights] Cache hit for ${cacheKey}`);
    return cached.result;
  }

  console.log(`[Insights] Cache miss for ${cacheKey}, fetching fresh data`);

  try {
    // Step 1: Get financial summary
    const summary = await getInsightsSummary({ userId, yearMonth });

    // Step 2: Check if API key is available
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
      console.warn("[Insights] API key not configured, using fallback cards");
      const fallbackCards = generateFallbackCards(summary);
      
      const result: GetInsightCardsResult = {
        cards: fallbackCards,
        isAiFallback: true,
      };
      
      // Cache fallback result
      cache.set(cacheKey, {
        result,
        timestamp: now,
      });

      return result;
    }

    // Step 3: Build prompt
    const userPrompt = buildInsightsUserPrompt(summary);
    const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;

    // Step 4: Generate insights from AI
    let aiResponse: string;
    try {
      aiResponse = await generateInsights(fullPrompt);
    } catch (error) {
      console.error("[Insights] AI generation failed:", {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        apiKey: import.meta.env.VITE_GEMINI_API_KEY ? 'SET (length: ' + import.meta.env.VITE_GEMINI_API_KEY.length + ')' : 'NOT SET'
      });
      // Fallback to local cards on AI error
      const fallbackCards = generateFallbackCards(summary);
      
      const result: GetInsightCardsResult = {
        cards: fallbackCards,
        isAiFallback: true,
      };
      
      cache.set(cacheKey, {
        result,
        timestamp: now,
      });
      
      return result;
    }

    // Step 5: Parse AI response
    const cards = parseCards(aiResponse, summary);

    const result: GetInsightCardsResult = {
      cards,
      isAiFallback: false,
    };

    // Step 6: Cache and return
    cache.set(cacheKey, {
      result,
      timestamp: now,
    });

    console.log(`[Insights] Successfully generated ${cards.length} cards for ${cacheKey}`);
    return result;

  } catch (error) {
    console.error("[Insights] Error generating cards:", error);
    
    // Final fallback: try to generate simple cards without summary
    const fallbackCards: InsightCard[] = [
      {
        type: "insight",
        title: "Unable to Load Insights",
        text: "We're having trouble generating insights. Please try again later.",
        severity: "info",
      },
    ];

    return {
      cards: fallbackCards,
      isAiFallback: true,
    };
  }
}

/**
 * Clear cache for a specific user and month, or all cache
 * 
 * @param params - Optional userId and yearMonth to clear specific entry
 *                If userId is not provided, uses authenticated user
 */
export async function clearInsightsCache(params?: GetInsightCardsParams): Promise<void> {
  if (!params) {
    cache.clear();
    console.log("[Insights] Cleared all cache");
    return;
  }

  const { yearMonth } = params;
  
  // Use provided userId or get authenticated user (mirroring getInsightCards logic)
  let userId = params.userId;
  
  if (!userId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.warn("[Insights] Cannot clear cache: not authenticated");
      return;
    }
    userId = user.id;
  }

  if (yearMonth) {
    const cacheKey = `insights:${userId}:${yearMonth}`;
    cache.delete(cacheKey);
    console.log(`[Insights] Cleared cache for ${cacheKey}`);
  } else {
    // Clear all entries for this user
    const prefix = `insights:${userId}:`;
    const keysToDelete: string[] = [];
    
    cache.forEach((_, key) => {
      if (key.startsWith(prefix)) {
        keysToDelete.push(key);
      }
    });
    
    keysToDelete.forEach(key => cache.delete(key));
    console.log(`[Insights] Cleared ${keysToDelete.length} cache entries for user ${userId}`);
  }
}
