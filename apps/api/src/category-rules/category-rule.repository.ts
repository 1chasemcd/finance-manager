import type { Result } from "@finapp/result";
import type { CategoryRule } from "./category-rule.types";
import type { WriteCategoryRuleRequest } from "@finapp/schema";

export interface CategoryRuleRepository {
  all(groupId: number): Promise<CategoryRule[]>;
  create(groupId: number, input: WriteCategoryRuleRequest): Promise<Result<CategoryRule>>;
  delete(groupId: number, id: number): Promise<Result>;
}
