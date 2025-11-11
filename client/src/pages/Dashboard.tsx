import Header from "@/components/Header";
import DashboardCard from "@/components/DashboardCard";
import AddTransactionForm from "@/components/AddTransactionForm";
import TransactionList from "@/components/TransactionList";
import BudgetEditor from "@/components/BudgetEditor";
import Subscriptions from "@/components/Subscriptions";
import AiInsights from "@/components/AiInsights";
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { monthKey } from "@/utils/date";

export default function Dashboard() {
  const [currentMonth, setCurrentMonth] = useState(() => monthKey(new Date()));

  // Fetch dashboard metrics
  const { data: metrics, isLoading } = useQuery<{
    income: number;
    expenses: number;
    balance: number;
    remaining: number;
  }>({
    queryKey: ["dashboard", currentMonth],
    queryFn: async () => {
      const { getDashboardMetrics } = await import("@/lib/supabase-db");
      return getDashboardMetrics(currentMonth);
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  const handleMonthChange = (newMonth: Date) => {
    setCurrentMonth(monthKey(newMonth));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onMonthChange={handleMonthChange} currentMonth={currentMonth} />
      <main className="mx-auto max-w-7xl px-4 py-6" role="main">
        <div className="space-y-6">
          <section aria-labelledby="dashboard-heading">
            <h2 id="dashboard-heading" className="sr-only">
              Financial Overview
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <DashboardCard
                title="Total Income"
                amount={isLoading ? 0 : (metrics?.income || 0)}
                icon={TrendingUp}
                trend="+12% from last month"
                trendPositive={true}
                testId="card-income"
              />
              <DashboardCard
                title="Total Expenses"
                amount={isLoading ? 0 : (metrics?.expenses || 0)}
                icon={TrendingDown}
                trend="+5% from last month"
                trendPositive={false}
                testId="card-expenses"
              />
              <DashboardCard
                title="Balance"
                amount={isLoading ? 0 : (metrics?.balance || 0)}
                icon={Wallet}
                testId="card-balance"
              />
              <Card className="p-6" data-testid="card-remaining">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground" data-testid="text-card-remaining-label">
                      Remaining Budget
                    </p>
                    <p
                      className="mt-2 text-4xl font-bold font-mono"
                      data-testid="text-card-remaining-amount"
                    >
                      {new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                      }).format(isLoading ? 0 : (metrics?.remaining || 0))}
                    </p>
                    {!isLoading && (metrics?.remaining || 0) < 0 && (
                      <Badge variant="destructive" className="mt-2" data-testid="badge-over-budget">
                        Over budget
                      </Badge>
                    )}
                  </div>
                  <div className="rounded-lg bg-primary/10 p-3">
                    <PiggyBank className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                </div>
              </Card>
            </div>
          </section>

          <section aria-labelledby="insights-heading">
            <h2 id="insights-heading" className="sr-only">
              AI-Powered Financial Insights
            </h2>
            <AiInsights currentMonth={currentMonth} />
          </section>

          <section aria-labelledby="add-transaction-heading">
            <h2 id="add-transaction-heading" className="sr-only">
              Add New Transaction
            </h2>
            <AddTransactionForm />
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section aria-labelledby="transactions-heading">
              <h2 id="transactions-heading" className="sr-only">
                Transaction History
              </h2>
              <TransactionList currentMonth={currentMonth} />
            </section>

            <section aria-labelledby="budget-heading">
              <h2 id="budget-heading" className="sr-only">
                Budget Management
              </h2>
              <BudgetEditor currentMonth={currentMonth} />
            </section>
          </div>

          <section aria-labelledby="subscriptions-heading">
            <h2 id="subscriptions-heading" className="sr-only">
              Active Subscriptions
            </h2>
            <Subscriptions />
          </section>
        </div>
      </main>
    </div>
  );
}
