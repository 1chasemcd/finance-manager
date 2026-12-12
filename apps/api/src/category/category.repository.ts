import { err, match, ok, type Result } from "@finapp/result";
import type { Category, DuplicateNameErr, InUseErr } from "./category.types";
import type { WriteCategoryRequest } from "@finapp/schema";
import type { Db } from "@/db/client";
import { handleSqliteConstraintError } from "@/db/errors";
import { categories } from "@/db/schema";
import { getColumns, and, eq } from "drizzle-orm";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";
import { invalidOperationErr, type InvalidOperationErr } from "@/core/invalid-operation";

const duplicateNameErr = () => err("DuplicateNameErr");
const inUseErr = () => err("InUseErr");

export interface CategoryRepository {
  all(): Promise<Category[]>;
  byId(id: number): Promise<Category | undefined>;
  create(input: WriteCategoryRequest): Promise<Result<Category, DuplicateNameErr>>;
  update(
    id: number,
    input: WriteCategoryRequest,
  ): Promise<Result<void, DuplicateNameErr | InvalidOperationErr>>;
  delete(id: number): Promise<Result<void, InUseErr | InvalidOperationErr>>;
}

export class CategoryDrizzleRepository implements CategoryRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byId(id: number) {
    return this.db.query.categories.findFirst({
      columns: { groupId: false },
      where: { groupId: this.groupId, id },
    });
  }

  all() {
    return this.db.query.categories.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: WriteCategoryRequest) {
    const { groupId: _, ...returningColumns } = getColumns(categories);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(categories)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    return match(result, {
      Ok: ([row]) => ok(required(row)),
      UniqueErr: duplicateNameErr,
      Default: never,
    });
  }

  async update(id: number, input: WriteCategoryRequest) {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .update(categories)
        .set(input)
        .where(and(eq(categories.groupId, this.groupId), eq(categories.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes === 1 ? ok() : invalidOperationErr()),
      UniqueErr: duplicateNameErr,
      Default: never,
    });
  }
  async delete(id: number) {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(categories)
        .where(and(eq(categories.groupId, this.groupId), eq(categories.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes > 0 ? ok() : invalidOperationErr()),
      ForeignKeyErr: inUseErr,
      Default: never,
    });
  }
}
