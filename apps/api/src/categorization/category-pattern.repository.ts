import { err, match, ok, type Result } from "@finapp/result";
import type { CategoryPattern, DuplicatePattern } from "./category-pattern.types";
import type { WriteCategoryPatternRequest } from "@finapp/schema";
import type { Db } from "@/db/client";
import { handleSqliteConstraintError } from "@/db/errors";
import { categoryPatterns } from "@/db/schema";
import { getColumns, and, eq } from "drizzle-orm";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";

const duplicatePattern = () => err("DuplicatePattern");

export interface CategoryPatternRepository {
  all(): Promise<CategoryPattern[]>;
  create(input: WriteCategoryPatternRequest): Promise<Result<CategoryPattern, DuplicatePattern>>;
  delete(id: number): Promise<void>;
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

  async create(
    input: WriteCategoryPatternRequest,
  ): Promise<Result<CategoryPattern, DuplicatePattern>> {
    const { groupId: _, ...returningColumns } = getColumns(categoryPatterns);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(categoryPatterns)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    return match(result, {
      Ok: ([row]) => ok(required(row)),
      UniqueError: duplicatePattern,
      Default: never,
    });
  }

  async delete(id: number): Promise<void> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(categoryPatterns)
        .where(and(eq(categoryPatterns.groupId, this.groupId), eq(categoryPatterns.id, id))),
    );

    match(result, {
      Ok: ({ meta }) => meta.changes !== 1 && never(),
      Default: never,
    });
  }
}
