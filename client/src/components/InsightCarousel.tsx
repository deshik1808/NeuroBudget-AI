import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, TrendingUp, Lightbulb, Calendar, CreditCard, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InsightCard, InsightType, InsightSeverity } from "@/types/insights";

interface InsightCarouselProps {
  cards: InsightCard[];
  isLoading?: boolean;
  onRetry?: () => void;
}

const ICON_MAP: Record<InsightType, typeof Lightbulb> = {
  insight: Lightbulb,
  forecast: TrendingUp,
  suggestion: AlertCircle,
  subscription: Calendar,
};

const SEVERITY_COLORS: Record<InsightSeverity, string> = {
  info: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  warning: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  success: "bg-green-500/10 text-green-700 dark:text-green-400",
};

export function InsightCarousel({ cards, isLoading, onRetry }: InsightCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalCards = cards.length;

  // Compute safe index (clamp to valid range)
  const safeIndex = totalCards > 0 ? Math.min(currentIndex, totalCards - 1) : 0;

  // Clamp currentIndex state when cards array shrinks (async update for next render)
  useEffect(() => {
    if (totalCards > 0 && currentIndex >= totalCards) {
      setCurrentIndex(totalCards - 1);
    }
  }, [totalCards, currentIndex]);

  // Auto-rotate timer
  useEffect(() => {
    if (totalCards === 0 || isPaused || isLoading) return;

    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalCards);
    }, 6000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [totalCards, isPaused, isLoading]);

  // Navigation handlers
  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + totalCards) % totalCards);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % totalCards);
  };

  const goToIndex = (index: number) => {
    setCurrentIndex(index);
  };

  // Touch swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;

    if (Math.abs(distance) < minSwipeDistance) return;

    if (distance > 0) {
      goToNext();
    } else {
      goToPrevious();
    }

    setTouchStart(null);
    setTouchEnd(null);
  };

  // Loading state
  if (isLoading) {
    return (
      <Card className="w-full" data-testid="insight-carousel-loading">
        <CardContent className="flex items-center justify-center min-h-[200px]">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">Loading insights...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (totalCards === 0) {
    return (
      <Card className="w-full" data-testid="insight-carousel-empty">
        <CardContent className="flex items-center justify-center min-h-[200px]">
          <div className="flex flex-col items-center gap-3 text-center">
            <Lightbulb className="h-12 w-12 text-muted-foreground" />
            <div>
              <p className="font-medium">No insights available</p>
              <p className="text-sm text-muted-foreground">Add some transactions to get started</p>
            </div>
            {onRetry && (
              <Button onClick={onRetry} variant="outline" size="sm" data-testid="button-retry-insights">
                Retry
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentCard = cards[safeIndex];
  
  // Guard against undefined card (shouldn't happen but safety check)
  if (!currentCard) {
    return (
      <Card className="w-full" data-testid="insight-carousel-empty">
        <CardContent className="flex items-center justify-center min-h-[200px]">
          <div className="flex flex-col items-center gap-3 text-center">
            <Lightbulb className="h-12 w-12 text-muted-foreground" />
            <div>
              <p className="font-medium">No insights available</p>
              <p className="text-sm text-muted-foreground">Please wait...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  const Icon = ICON_MAP[currentCard.type];
  const severityClass = SEVERITY_COLORS[currentCard.severity];

  return (
    <div
      className="w-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      data-testid="insight-carousel"
    >
      <Card className="relative overflow-hidden">
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className={`p-2 rounded-md ${severityClass}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-base leading-tight" data-testid="insight-card-title">
                {currentCard.title}
              </CardTitle>
              <Badge variant="outline" className="mt-1 text-xs capitalize" data-testid="insight-card-type">
                {currentCard.type}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed" data-testid="insight-card-text">
            {currentCard.text}
          </p>

          {currentCard.cta && (
            <Button
              variant="default"
              size="sm"
              className="w-full"
              onClick={() => {
                console.log(`CTA action: ${currentCard.cta!.action}`);
              }}
              data-testid="insight-card-cta"
            >
              {currentCard.cta.label}
            </Button>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={goToPrevious}
              disabled={totalCards <= 1}
              data-testid="button-previous-insight"
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {/* Pagination Dots */}
            <div className="flex gap-1.5" data-testid="insight-pagination">
              {cards.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToIndex(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === safeIndex
                      ? "w-6 bg-primary"
                      : "w-2 bg-muted-foreground/30 hover-elevate"
                  }`}
                  aria-label={`Go to insight ${index + 1}`}
                  data-testid={`dot-${index}`}
                />
              ))}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={goToNext}
              disabled={totalCards <= 1}
              data-testid="button-next-insight"
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
