import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface DashboardCardProps {
  title: string;
  amount: number;
  icon: LucideIcon;
  trend?: string;
  trendPositive?: boolean;
  testId?: string;
}

export default function DashboardCard({
  title,
  amount,
  icon: Icon,
  trend,
  trendPositive,
  testId,
}: DashboardCardProps) {
  const formattedAmount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);

  return (
    <Card className="p-6" data-testid={testId}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground" data-testid={`text-${testId}-label`}>
            {title}
          </p>
          <p
            className="mt-2 text-4xl font-bold font-mono"
            data-testid={`text-${testId}-amount`}
          >
            {formattedAmount}
          </p>
          {trend && (
            <p
              className={`mt-2 text-sm ${
                trendPositive ? "text-primary" : "text-muted-foreground"
              }`}
              data-testid={`text-${testId}-trend`}
            >
              {trend}
            </p>
          )}
        </div>
        <div className="rounded-lg bg-primary/10 p-3">
          <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
        </div>
      </div>
    </Card>
  );
}
