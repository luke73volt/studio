import type { LucideIcon } from "lucide-react";

export type Appointment = {
  id: string;
  title: string;
  date: Date;
  startTime: string;
  endTime: string;
  notes?: string;
};

export type FinancialMetric = {
  label: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease';
  icon: LucideIcon;
};

export type ChartData = {
  month: string;
  revenue: number;
  expenses: number;
};
