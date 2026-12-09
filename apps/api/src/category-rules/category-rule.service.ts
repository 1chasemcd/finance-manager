import type { CategoryRule } from "./category-rule.types";
import { err, type Result } from "@finapp/result";
import type { CategoryRuleRepository } from "./category-rule.repository";
import type { WriteCategoryRuleRequest } from "@finapp/schema";

type NotFound = "NotFound";

export class CategoryRuleService {
  constructor(private readonly categoryRules: CategoryRuleRepository) {}

  all(): Promise<CategoryRule[]> {
    return this.categoryRules.all();
  }

  create(request: WriteCategoryRuleRequest): Promise<Result<CategoryRule>> {
    return this.categoryRules.create(request);
  }

  async delete(id: number): Promise<Result<void, NotFound>> {
    const result = await this.categoryRules.delete(id);
    if (result.isErr) return err("NotFound");
    return result;
  }
}
