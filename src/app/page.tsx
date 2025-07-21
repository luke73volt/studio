import { DollarSign, Wallet, TrendingUp } from 'lucide-react';
import { FinancialSummary } from '@/components/dashboard/financial-summary';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { FinancialMetric } from "@/lib/types";

const metrics: FinancialMetric[] = [
  {
    label: "Total Revenue",
    value: "$45,231.89",
    change: "+20.1%",
    changeType: "increase",
    icon: DollarSign,
  },
  {
    label: "Total Expenses",
    value: "$21,112.45",
    change: "+12.2%",
    changeType: "increase",
    icon: Wallet,
  },
  {
    label: "Profit",
    value: "$24,119.44",
    change: "+31.5%",
    changeType: "increase",
    icon: TrendingUp,
  },
];

export default function DashboardPage() {
  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Dashboard</h1>
      </div>
      <FinancialSummary metrics={metrics} />
      <RevenueChart />
    </main>
  );
}
