import { Lightbulb } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { InsightCarousel } from "@/components/InsightCarousel";
import { getInsightCards } from "@/services/insights";
import { useAuth } from "@/contexts/AuthContext";

interface AiInsightsProps {
  currentMonth: string;
}

export default function AiInsights({ currentMonth }: AiInsightsProps) {
  const { user } = useAuth();
  
  // Fetch AI-powered insights
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["insights", currentMonth],
    queryFn: async () => {
      return getInsightCards({ yearMonth: currentMonth });
    },
    enabled: !!user,
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const cards = data?.cards || [];
  const isAiFallback = data?.isAiFallback ?? false;
  const showFallbackNotice = error || isAiFallback;

  return (
    <div className="relative gradient-insights rounded-2xl p-8 shadow-glass" data-testid="ai-insights-section">
      <div className="flex items-center gap-3 mb-6">
        <div className="rounded-full bg-primary/10 p-2.5">
          <Lightbulb className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold font-display tracking-tight">AI Insights</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Smart financial recommendations powered by AI
          </p>
        </div>
        {showFallbackNotice && (
          <span className="text-xs text-muted-foreground px-3 py-1.5 rounded-full bg-muted/50" data-testid="text-fallback-notice">
            AI off — showing local tips
          </span>
        )}
      </div>

      <InsightCarousel 
        cards={cards} 
        isLoading={isLoading}
        onRetry={() => refetch()}
      />
    </div>
  );
}
