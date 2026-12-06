import type { CategoryRule } from "./category-rule.types";
import { err, type Result } from "@finapp/result";
import type { CategoryRuleRepository } from "./category-rule.repository";
import type { WriteCategoryRuleRequest } from "@finapp/schema";
import type { User } from "@/users/user.types";

type NotFound = "NotFound";

export class CategoryRuleService {
  constructor(
    private readonly categoryRules: CategoryRuleRepository,
    private readonly currentUser: User,
  ) {}

  all(): Promise<CategoryRule[]> {
    const { groupId } = this.currentUser;
    return this.categoryRules.all(groupId);
  }

  create(request: WriteCategoryRuleRequest): Promise<Result<CategoryRule>> {
    const { groupId } = this.currentUser;
    return this.categoryRules.create(groupId, request);
  }

  async delete(id: number): Promise<Result<void, NotFound>> {
    const { groupId } = this.currentUser;

    const result = await this.categoryRules.delete(groupId, id);
    if (result.isErr) return err("NotFound");
    return result;
  }
}
