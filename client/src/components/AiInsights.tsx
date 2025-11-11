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
  const { data: cards = [], isLoading, error, refetch } = useQuery({
    queryKey: ["insights", currentMonth],
    queryFn: async () => {
      return getInsightCards({ yearMonth: currentMonth });
    },
    enabled: !!user,
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const hasApiKey = !!import.meta.env.VITE_GEMINI_API_KEY;
  const showFallbackNotice = error || !hasApiKey;

  return (
    <div className="space-y-4" data-testid="ai-insights-section">
      <div className="flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">AI Insights</h2>
        {showFallbackNotice && (
          <span className="text-xs text-muted-foreground ml-auto" data-testid="text-fallback-notice">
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
