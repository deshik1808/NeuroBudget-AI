import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lightbulb, TrendingDown, AlertTriangle, CheckCircle, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Budget, Transaction } from "@shared/schema";
import { apiRequest } from "@/lib/api";

interface Insight {
  id: string;
  title: string;
  description: string;
  priority: "info" | "warning" | "success";
  actionLabel?: string;
}

interface AiInsightsProps {
  currentMonth: string;
}

export default function AiInsights({ currentMonth }: AiInsightsProps) {
  const [expandedInsight, setExpandedInsight] = useState<string | null>(null);

  const [year, month] = currentMonth.split("-").map(Number);
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions", startDate, endDate],
    queryFn: () => apiRequest(`/api/transactions?startDate=${startDate}&endDate=${endDate}`),
  });

  const { data: budgets = [] } = useQuery<Budget[]>({
    queryKey: ["/api/budgets", currentMonth],
    queryFn: () => apiRequest(`/api/budgets?month=${currentMonth}`),
  });

  // Generate AI insights based on data
  const generateInsights = (): Insight[] => {
    const insights: Insight[] = [];

    // Check for over-budget categories
    budgets.forEach((budget) => {
      const spent = transactions
        .filter(t => t.type === "expense" && t.category === budget.category)
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const allocated = parseFloat(budget.allocated);

      if (spent > allocated) {
        const overage = spent - allocated;
        insights.push({
          id: `over-budget-${budget.category}`,
          title: `Over Budget: ${budget.category}`,
          description: `You've exceeded your ${budget.category} budget by ₹${overage.toFixed(2)}. Consider reducing spending in this category to stay on track.`,
          priority: "warning",
          actionLabel: "View Budget",
        });
      }
    });

    // Check total spending vs income
    const totalIncome = transactions
      .filter(t => t.type === "income")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const totalExpenses = transactions
      .filter(t => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    if (totalExpenses < totalIncome * 0.7) {
      insights.push({
        id: "savings-on-track",
        title: "Great Savings Progress!",
        description: `You're saving ${(((totalIncome - totalExpenses) / totalIncome) * 100).toFixed(0)}% of your income this month. Keep up the excellent work!`,
        priority: "success",
        actionLabel: "View Savings",
      });
    } else if (totalExpenses > totalIncome) {
      insights.push({
        id: "spending-exceeds-income",
        title: "Spending Alert",
        description: `Your expenses (₹${totalExpenses.toFixed(2)}) exceed your income (₹${totalIncome.toFixed(2)}) this month. Review your spending and consider adjusting your budget.`,
        priority: "warning",
        actionLabel: "Review Transactions",
      });
    }

    // No transactions this month
    if (transactions.length === 0) {
      insights.push({
        id: "no-transactions",
        title: "No Transactions Yet",
        description: "Start tracking your income and expenses to get personalized insights about your financial habits.",
        priority: "info",
        actionLabel: "Add Transaction",
      });
    }

    return insights;
  };

  const insights = generateInsights();

  const getIcon = (priority: string) => {
    switch (priority) {
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-destructive" />;
      case "success":
        return <CheckCircle className="h-5 w-5 text-primary" />;
      default:
        return <Lightbulb className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "warning":
        return "Action Needed";
      case "success":
        return "On Track";
      default:
        return "Info";
    }
  };

  const handleAction = (insightId: string) => {
    console.log("Insight action triggered", insightId);
    // TODO: Implement insight action functionality
  };

  const toggleExpanded = (insightId: string) => {
    setExpandedInsight(expandedInsight === insightId ? null : insightId);
  };

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-2">
        <TrendingDown className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">AI Insights</h2>
      </div>

      {insights.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          <p>Add more transactions to get personalized insights.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {insights.map((insight) => {
            const isExpanded = expandedInsight === insight.id;
            const shortDescription =
              insight.description.length > 100 && !isExpanded
                ? insight.description.substring(0, 100) + "..."
                : insight.description;

            return (
              <Card
                key={insight.id}
                className="p-4 hover-elevate cursor-pointer"
                data-testid={`card-insight-${insight.id}`}
                onClick={() => toggleExpanded(insight.id)}
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
              >
                <div className="flex gap-3">
                  <div className="mt-1">{getIcon(insight.priority)}</div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-medium" data-testid={`text-insight-title-${insight.id}`}>
                        {insight.title}
                      </h3>
                      <Badge
                        variant={insight.priority === "warning" ? "destructive" : "secondary"}
                        data-testid={`badge-priority-${insight.id}`}
                      >
                        {getPriorityLabel(insight.priority)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground" data-testid={`text-insight-description-${insight.id}`}>
                      {shortDescription}
                    </p>
                    {insight.actionLabel && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAction(insight.id);
                        }}
                        data-testid={`button-insight-action-${insight.id}`}
                      >
                        {insight.actionLabel}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </Card>
  );
}
