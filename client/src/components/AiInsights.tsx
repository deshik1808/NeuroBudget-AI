import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lightbulb, TrendingDown, AlertTriangle, CheckCircle, ArrowRight } from "lucide-react";
import { useState } from "react";

interface Insight {
  id: string;
  title: string;
  description: string;
  priority: "info" | "warning" | "success";
  actionLabel?: string;
}

export default function AiInsights() {
  const [expandedInsight, setExpandedInsight] = useState<string | null>(null);

  // TODO: Remove mock data - replace with real AI-generated insights
  const insights: Insight[] = [
    {
      id: "1",
      title: "Reduce Entertainment Spending",
      description:
        "You've exceeded your entertainment budget by 10% this month. Consider reducing dining out expenses to stay on track. You could save approximately $50 by preparing meals at home 2-3 times per week.",
      priority: "warning",
      actionLabel: "View Details",
    },
    {
      id: "2",
      title: "Savings Goal Progress",
      description:
        "Great job! You're on track to reach your monthly savings goal. Keep up the momentum by maintaining your current spending habits.",
      priority: "success",
      actionLabel: "View Savings",
    },
    {
      id: "3",
      title: "Upcoming Subscriptions",
      description:
        "You have 3 subscriptions renewing in the next 7 days totaling $80.97. Make sure you have sufficient funds available.",
      priority: "info",
      actionLabel: "Review Subscriptions",
    },
  ];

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
    </Card>
  );
}
