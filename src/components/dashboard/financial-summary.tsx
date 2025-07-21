import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FinancialMetric } from "@/lib/types";
import { cn } from "@/lib/utils";

export function FinancialSummary({ metrics }: { metrics: FinancialMetric[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {metrics.map((metric) => (
        <Card key={metric.label}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
            <metric.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metric.value}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <span
                className={cn(
                  "flex items-center gap-1",
                  metric.changeType === "increase"
                    ? "text-green-600"
                    : "text-red-600"
                )}
              >
                {metric.changeType === "increase" ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                {metric.change}
              </span>
              vs. last month
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
