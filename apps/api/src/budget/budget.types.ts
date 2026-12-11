export interface Budget {
  id: number;
  name: string;
  startDate: Temporal.PlainDate;
  endDate: Temporal.PlainDate;
}
export interface WriteBudgetInput {
  name: string;
  startDate: Temporal.PlainDate;
  endDate: Temporal.PlainDate;
}

export interface BudgetCategory {
  categoryId: number;
}

export type InUseError = "InUseError";
export type DateOverlapError = "DateOverlapError";
export type DateOrderError = "DateOrderError";
export type DateRangeError = "DateRangeError";
export type TransactionOnDateError = "TransactionOnDateError";
