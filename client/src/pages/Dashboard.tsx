import Header from "@/components/Header";
import DashboardCard from "@/components/DashboardCard";
import AddTransactionForm from "@/components/AddTransactionForm";
import TransactionList from "@/components/TransactionList";
import BudgetEditor from "@/components/BudgetEditor";
import Subscriptions from "@/components/Subscriptions";
import AiInsights from "@/components/AiInsights";
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from "lucide-react";

export default function Dashboard() {
  // TODO: Replace with real data from API
  const dashboardData = {
    income: 5800,
    expenses: 3245.5,
    balance: 2554.5,
    remaining: 1150,
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6" role="main">
        <div className="space-y-6">
          <section aria-labelledby="dashboard-heading">
            <h2 id="dashboard-heading" className="sr-only">
              Financial Overview
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <DashboardCard
                title="Total Income"
                amount={dashboardData.income}
                icon={TrendingUp}
                trend="+12% from last month"
                trendPositive={true}
                testId="card-income"
              />
              <DashboardCard
                title="Total Expenses"
                amount={dashboardData.expenses}
                icon={TrendingDown}
                trend="+5% from last month"
                trendPositive={false}
                testId="card-expenses"
              />
              <DashboardCard
                title="Balance"
                amount={dashboardData.balance}
                icon={Wallet}
                testId="card-balance"
              />
              <DashboardCard
                title="Remaining Budget"
                amount={dashboardData.remaining}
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
              <TransactionList />
            </section>

            <section aria-labelledby="budget-heading">
              <h2 id="budget-heading" className="sr-only">
                Budget Management
              </h2>
              <BudgetEditor />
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
            <AiInsights />
          </section>
        </div>
      </main>
    </div>
  );
}
