import { useState } from "react";
import { InsightCarousel } from "@/components/InsightCarousel";
import { InsightCard } from "@/types/insights";
import { Button } from "@/components/ui/button";

const mockCards: InsightCard[] = [
  {
    type: "insight",
    title: "Great Budget Control",
    text: "You've stayed within your budget limits for groceries this month. Your disciplined spending in this category is helping you maintain financial stability.",
    severity: "success",
  },
  {
    type: "forecast",
    title: "Projected Monthly Total",
    text: "Based on your current spending rate of ₹450/day, you're projected to spend ₹13,500 by month-end. You have ₹6,500 left in your budget.",
    severity: "warning",
    cta: {
      label: "View Budget Details",
      action: "/budgets",
    },
  },
  {
    type: "subscription",
    title: "Upcoming Subscriptions",
    text: "You have 2 subscriptions due in the next week: Netflix (₹199 on Nov 15) and Spotify (₹119 on Nov 18). Total: ₹318.",
    severity: "info",
    cta: {
      label: "Manage Subscriptions",
      action: "/subscriptions",
    },
  },
  {
    type: "suggestion",
    title: "Transport Budget Alert",
    text: "You've spent 85% of your transport budget. Consider using public transport or carpooling to avoid overspending this month.",
    severity: "warning",
  },
  {
    type: "insight",
    title: "Entertainment Spending Down",
    text: "Your entertainment spending is 30% lower than last month. Great job cutting back on non-essential expenses while staying on budget!",
    severity: "success",
  },
];

export default function InsightsTest() {
  const [cards, setCards] = useState<InsightCard[]>(mockCards);
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setCards(mockCards);
      setIsLoading(false);
    }, 1000);
  };

  const handleRemoveCard = () => {
    if (cards.length > 0) {
      setCards((prev) => prev.slice(0, -1));
    }
  };

  const handleReset = () => {
    setCards(mockCards);
  };

  return (
    <div className="container max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Insight Carousel Test</h1>
        <p className="text-muted-foreground">
          Test the carousel with auto-rotation, hover pause, swipe gestures, and navigation.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Button onClick={handleRefresh} variant="outline" size="sm" data-testid="button-refresh">
            Simulate Loading
          </Button>
          <Button onClick={handleRemoveCard} variant="outline" size="sm" data-testid="button-remove-card">
            Remove Last Card ({cards.length})
          </Button>
          <Button onClick={handleReset} variant="outline" size="sm" data-testid="button-reset">
            Reset to 5 Cards
          </Button>
          <Button onClick={() => setCards([])} variant="outline" size="sm" data-testid="button-clear-all">
            Clear All (Empty State)
          </Button>
        </div>

        <div className="bg-muted/50 p-4 rounded-lg">
          <h2 className="font-semibold mb-2">Features to Test:</h2>
          <ul className="text-sm space-y-1 text-muted-foreground">
            <li>✓ Auto-rotation every 6 seconds</li>
            <li>✓ Hover over card to pause rotation</li>
            <li>✓ Click arrows to navigate manually</li>
            <li>✓ Click dots to jump to specific card</li>
            <li>✓ Swipe left/right on touch devices</li>
            <li>✓ Loading state with spinner</li>
            <li>✓ Empty state with retry button</li>
            <li>✓ Index clamping when cards are removed</li>
          </ul>
        </div>
      </div>

      <InsightCarousel cards={cards} isLoading={isLoading} onRetry={handleReset} />

      <div className="bg-card border rounded-lg p-4">
        <h3 className="font-semibold mb-2">Current State</h3>
        <div className="text-sm space-y-1">
          <p>
            <span className="font-medium">Cards:</span> {cards.length}
          </p>
          <p>
            <span className="font-medium">Loading:</span> {isLoading ? "Yes" : "No"}
          </p>
        </div>
      </div>
    </div>
  );
}
