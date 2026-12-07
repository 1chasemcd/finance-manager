export interface Budget {
  id: number;
  name: string;
  startDate: Temporal.PlainDate;
  endDate: Temporal.PlainDate;
}

export interface BudgetDetail {
  id: number;
  name: string;
  startDate: Temporal.PlainDate;
  endDate: Temporal.PlainDate;
  categoryIds: number[];
}

export interface WriteBudgetInput {
  name: string;
  startDate: Temporal.PlainDate;
  endDate: Temporal.PlainDate;
  categoryIds: number[];
}
