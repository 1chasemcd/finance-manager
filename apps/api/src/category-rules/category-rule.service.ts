import type { CategoryRule } from "./category-rule.types";
import type { CurrentUser } from "@/identity/current-user";
import { err, type Result } from "@finapp/result";
import type { CategoryRuleRepository } from "./category-rule.repository";
import type { WriteCategoryRuleRequest } from "@finapp/schema";

type NotFound = "NotFound";

export class CategoryRuleService {
  constructor(
    private readonly categoryRules: CategoryRuleRepository,
    private readonly currentUser: CurrentUser,
  ) {}

  all(): Promise<CategoryRule[]> {
    const { groupId } = this.currentUser.require();
    return this.categoryRules.all(groupId);
  }

  create(request: WriteCategoryRuleRequest): Promise<Result<CategoryRule>> {
    const { groupId } = this.currentUser.require();
    return this.categoryRules.create(groupId, request);
  }

  async delete(id: number): Promise<Result<void, NotFound>> {
    const { groupId } = this.currentUser.require();

    const result = await this.categoryRules.delete(groupId, id);
    if (result.isErr) return err("NotFound");
    return result;
  }
}
