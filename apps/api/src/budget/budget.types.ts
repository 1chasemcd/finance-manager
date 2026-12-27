export interface Budget {
  id: number;
  name: string;
  startDate: Temporal.PlainDate;
  endDate: Temporal.PlainDate;
}

export interface BudgetToWrite {
  name: string;
  startDate: Temporal.PlainDate;
  endDate: Temporal.PlainDate;
}

export interface BudgetDetail extends Budget {
  categories: BudgetCategory[];
}

export interface BudgetCategory {
  categoryId: number;
}

export type InUseErr = "InUseErr";
export type DateOrderErr = "DateOrderErr";
export type DateRangeErr = "DateRangeErr";
