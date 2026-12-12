import { err, match, ok, type Result } from "@finapp/result";
import type { CategoryPattern, DuplicatePatternErr } from "./category-pattern.types";
import type { WriteCategoryPatternRequest } from "@finapp/schema";
import type { Db } from "@/db/client";
import { handleSqliteConstraintError } from "@/db/errors";
import { categoryPatterns } from "@/db/schema";
import { getColumns, and, eq } from "drizzle-orm";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";
import { invalidOperationErr, type InvalidOperationErr } from "@/core/invalid-operation";

const duplicatePatternErr = () => err("DuplicatePatternErr");

export interface CategoryPatternRepository {
  all(): Promise<CategoryPattern[]>;
  create(
    input: WriteCategoryPatternRequest,
  ): Promise<Result<CategoryPattern, DuplicatePatternErr | InvalidOperationErr>>;
  delete(id: number): Promise<Result>;
}

export class CategoryPatternDrizzleRepository implements CategoryPatternRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  all() {
    return this.db.query.categoryPatterns.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: WriteCategoryPatternRequest) {
    const { groupId: _, ...returningColumns } = getColumns(categoryPatterns);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(categoryPatterns)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    return match(result, {
      Ok: ([row]) => ok(required(row)),
      UniqueErr: duplicatePatternErr,
      ForeignKeyErr: invalidOperationErr,
      Default: never,
    });
  }

  async delete(id: number) {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(categoryPatterns)
        .where(and(eq(categoryPatterns.groupId, this.groupId), eq(categoryPatterns.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes === 1 ? ok() : err()),
      Default: never,
    });
  }
}
