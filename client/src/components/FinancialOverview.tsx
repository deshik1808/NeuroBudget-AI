import { motion, useSpring, useTransform } from "framer-motion";
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/utils/format";
import { useEffect } from "react";

interface FinancialOverviewProps {
  income: number;
  expenses: number;
  balance: number;
  remaining: number;
  isLoading?: boolean;
}

interface StatCardProps {
  label: string;
  amount: number;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  trend?: string;
  trendPositive?: boolean;
  showOverBudget?: boolean;
  testId?: string;
  isLoading?: boolean;
}

function AnimatedNumber({ value }: { value: number }) {
  const spring = useSpring(0, { duration: 1500 });
  const display = useTransform(spring, (current) =>
    formatINR(current)
  );

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
}

function StatCard({
  label,
  amount,
  icon: Icon,
  iconBg,
  iconColor,
  trend,
  trendPositive,
  showOverBudget,
  testId,
  isLoading = false,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative group"
      data-testid={testId}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            {label}
          </p>
          <div className={`rounded-full p-2.5 ${iconBg} transition-transform duration-300 group-hover:scale-110`}>
            <Icon className={`h-5 w-5 ${iconColor}`} aria-hidden="true" />
          </div>
        </div>
        
        <div className="space-y-2">
          {isLoading ? (
            <div className="skeleton h-10 w-32 rounded-md" />
          ) : (
            <p
              className="text-3xl font-bold font-mono tabular-nums"
              data-testid={`${testId}-amount`}
            >
              <AnimatedNumber value={amount} />
            </p>
          )}
          
          {trend && !isLoading && (
            <p
              className={`text-xs font-medium ${
                trendPositive ? "text-primary" : "text-destructive"
              }`}
            >
              {trend}
            </p>
          )}
          
          {showOverBudget && !isLoading && amount < 0 && (
            <Badge variant="destructive" className="text-xs" data-testid="badge-over-budget">
              Over budget
            </Badge>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function FinancialOverview({
  income,
  expenses,
  balance,
  remaining,
  isLoading = false,
}: FinancialOverviewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="glass-card p-8"
      data-testid="financial-overview"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold font-display tracking-tight">
          Financial Overview
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your monthly financial snapshot at a glance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
        <StatCard
          label="Total Income"
          amount={income}
          icon={TrendingUp}
          iconBg="bg-primary/10"
          iconColor="text-primary"
          trend="+12% from last month"
          trendPositive={true}
          testId="card-income"
          isLoading={isLoading}
        />
        
        <StatCard
          label="Total Expenses"
          amount={expenses}
          icon={TrendingDown}
          iconBg="bg-destructive/10"
          iconColor="text-destructive"
          trend="+5% from last month"
          trendPositive={false}
          testId="card-expenses"
          isLoading={isLoading}
        />
        
        <StatCard
          label="Balance"
          amount={balance}
          icon={Wallet}
          iconBg="bg-accent/20"
          iconColor="text-accent-foreground"
          testId="card-balance"
          isLoading={isLoading}
        />
        
        <StatCard
          label="Remaining Budget"
          amount={remaining}
          icon={PiggyBank}
          iconBg="bg-primary/10"
          iconColor="text-primary"
          showOverBudget={true}
          testId="card-remaining"
          isLoading={isLoading}
        />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.5 }}
        className="mt-6 pt-6 border-t border-border/50"
      >
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Savings Rate</span>
          {isLoading ? (
            <div className="skeleton h-5 w-12 rounded-md" />
          ) : (
            <span className="font-semibold text-primary">
              {income > 0
                ? `${Math.round(((income - expenses) / income) * 100)}%`
                : "0%"}
            </span>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
