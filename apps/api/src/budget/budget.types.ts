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
