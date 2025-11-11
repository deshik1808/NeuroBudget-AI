import Header from "@/components/Header";
import DashboardCard from "@/components/DashboardCard";
import AddTransactionForm from "@/components/AddTransactionForm";
import TransactionList from "@/components/TransactionList";
import BudgetEditor from "@/components/BudgetEditor";
import Subscriptions from "@/components/Subscriptions";
import AiInsights from "@/components/AiInsights";
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

export default function Dashboard() {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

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
    const monthStr = `${newMonth.getFullYear()}-${String(newMonth.getMonth() + 1).padStart(2, "0")}`;
    setCurrentMonth(monthStr);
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
              <DashboardCard
                title="Remaining Budget"
                amount={isLoading ? 0 : (metrics?.remaining || 0)}
                icon={PiggyBank}
                trend="77% of monthly budget"
                trendPositive={true}
                testId="card-remaining"
              />
            </div>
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

          <section aria-labelledby="insights-heading">
            <h2 id="insights-heading" className="sr-only">
              AI-Powered Financial Insights
            </h2>
            <AiInsights currentMonth={currentMonth} />
          </section>
        </div>
      </main>
    </div>
  );
}
