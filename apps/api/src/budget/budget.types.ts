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

export type InUseErr = "InUseErr";
export type DateOverlapErr = "DateOverlapErr";
export type DateOrderErr = "DateOrderErr";
export type DateRangeErr = "DateRangeErr";
export type TransactionOnDateErr = "TransactionOnDateErr";
