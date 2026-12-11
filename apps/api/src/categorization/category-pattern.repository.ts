import { err, ok, type Result } from "@finapp/result";
import type { CategoryPattern } from "./category-pattern.types";
import type { WriteCategoryPatternRequest } from "@finapp/schema";
import type { Db } from "@/db/client";
import { handleSqliteConstraintError } from "@/db/errors";
import { categoryPatterns } from "@/db/schema";
import { getColumns, and, eq } from "drizzle-orm";
import type { GroupId } from "@/group/group.types";

export interface CategoryPatternRepository {
  all(): Promise<CategoryPattern[]>;
  create(input: WriteCategoryPatternRequest): Promise<Result<CategoryPattern>>;
  delete(id: number): Promise<Result>;
}

export class CategoryPatternDrizzleRepository implements CategoryPatternRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  all(): Promise<CategoryPattern[]> {
    return this.db.query.categoryPatterns.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: WriteCategoryPatternRequest): Promise<Result<CategoryPattern>> {
    const { groupId: _, ...returningColumns } = getColumns(categoryPatterns);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(categoryPatterns)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    if (result.isErr || !result.data[0]) return err();
    return ok(result.data[0]);
  }

  async delete(id: number): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(categoryPatterns)
        .where(and(eq(categoryPatterns.groupId, this.groupId), eq(categoryPatterns.id, id))),
    );
    if (result.isErr || result.data.meta.changes === 0) return err();
    return ok();
  }
}
