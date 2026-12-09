import { err, ok, type Result } from "@finapp/result";
import type { CategoryRule } from "./category-rule.types";
import type { WriteCategoryRuleRequest } from "@finapp/schema";
import type { Db } from "@/db/client";
import { handleSqliteConstraintError } from "@/db/errors";
import { categoryRules } from "@/db/schema";
import { getColumns, and, eq } from "drizzle-orm";
import type { GroupId } from "@/core/group-id";

export interface CategoryRuleRepository {
  all(): Promise<CategoryRule[]>;
  create(input: WriteCategoryRuleRequest): Promise<Result<CategoryRule>>;
  delete(id: number): Promise<Result>;
}

export class CategoryRuleDrizzleRepository implements CategoryRuleRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  all(): Promise<CategoryRule[]> {
    return this.db.query.categoryRules.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: WriteCategoryRuleRequest): Promise<Result<CategoryRule>> {
    const { groupId: _, ...returningColumns } = getColumns(categoryRules);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(categoryRules)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    if (result.isErr || !result.data[0]) return err();
    return ok(result.data[0]);
  }

  async delete(id: number): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(categoryRules)
        .where(and(eq(categoryRules.groupId, this.groupId), eq(categoryRules.id, id))),
    );
    if (result.isErr || result.data.meta.changes === 0) return err();
    return ok();
  }
}
