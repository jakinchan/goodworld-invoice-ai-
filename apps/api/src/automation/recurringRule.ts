export type RecurringFrequency = "daily" | "weekly" | "monthly" | "yearly";

export interface RecurringRule {
  id: string;
  object: "recurring_rule";
  name: string;
  frequency: RecurringFrequency;
  dayOfMonth?: number;
  timezone: string;
  nextRunAt: string;
}

export function calculateNextMonthlyRun(from: Date, dayOfMonth: number, hour = 9) {
  const next = new Date(from);
  next.setHours(hour, 0, 0, 0);
  next.setDate(dayOfMonth);

  if (next <= from) {
    next.setMonth(next.getMonth() + 1);
    next.setDate(dayOfMonth);
  }

  return next.toISOString();
}
