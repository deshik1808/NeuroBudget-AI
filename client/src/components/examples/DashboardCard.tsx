import DashboardCard from "../DashboardCard";
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from "lucide-react";

export default function DashboardCardExample() {
  return (
    <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 xl:grid-cols-4">
      <DashboardCard
        title="Total Income"
        amount={5800}
        icon={TrendingUp}
        trend="+12% from last month"
        trendPositive={true}
        testId="card-income"
      />
      <DashboardCard
        title="Total Expenses"
        amount={3245.50}
        icon={TrendingDown}
        trend="+5% from last month"
        trendPositive={false}
        testId="card-expenses"
      />
      <DashboardCard
        title="Balance"
        amount={2554.50}
        icon={Wallet}
        testId="card-balance"
      />
      <DashboardCard
        title="Remaining Budget"
        amount={1150}
        icon={PiggyBank}
        trend="77% of monthly budget"
        trendPositive={true}
        testId="card-remaining"
      />
    </div>
  );
}
