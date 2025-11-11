import Header from "@/components/Header";
import FinancialOverview from "@/components/FinancialOverview";
import AddTransactionForm from "@/components/AddTransactionForm";
import TransactionList from "@/components/TransactionList";
import BudgetEditor from "@/components/BudgetEditor";
import Subscriptions from "@/components/Subscriptions";
import AiInsights from "@/components/AiInsights";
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
        <div className="space-y-8">
          <section aria-labelledby="dashboard-heading">
            <h2 id="dashboard-heading" className="sr-only">
              Financial Overview
            </h2>
            <FinancialOverview
              income={metrics?.income || 0}
              expenses={metrics?.expenses || 0}
              balance={metrics?.balance || 0}
              remaining={metrics?.remaining || 0}
              isLoading={isLoading}
            />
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
