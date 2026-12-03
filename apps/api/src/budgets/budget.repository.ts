import type { Budget, WriteBudgetInput } from "./budget.types";
import type { Result } from "@finapp/result";

export interface BudgetRepository {
  byId(groupId: number, id: number): Promise<Budget | undefined>;
  all(groupId: number): Promise<Budget[]>;
  create(groupId: number, input: WriteBudgetInput): Promise<Result<Budget>>;
  update(groupId: number, id: number, input: WriteBudgetInput): Promise<Result>;
  delete(groupId: number, id: number): Promise<Result>;
}
