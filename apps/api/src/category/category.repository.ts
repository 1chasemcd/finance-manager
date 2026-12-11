import { err, ok, type Result } from "@finapp/result";
import type { Category } from "./category.types";
import type { WriteCategoryRequest } from "@finapp/schema";
import type { Db } from "@/db/client";
import { handleSqliteConstraintError } from "@/db/errors";
import { categories } from "@/db/schema";
import { getColumns, and, eq } from "drizzle-orm";
import type { GroupId } from "@/group/group.types";

export interface CategoryRepository {
  all(): Promise<Category[]>;
  byId(id: number): Promise<Category | undefined>;
  create(input: WriteCategoryRequest): Promise<Result<Category>>;
  update(id: number, input: WriteCategoryRequest): Promise<Result>;
  delete(id: number): Promise<Result>;
}

export class CategoryDrizzleRepository implements CategoryRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byId(id: number): Promise<Category | undefined> {
    return this.db.query.categories.findFirst({
      columns: { groupId: false },
      where: { groupId: this.groupId, id },
    });
  }

  all(): Promise<Category[]> {
    return this.db.query.categories.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: WriteCategoryRequest): Promise<Result<Category>> {
    const { groupId: _, ...returningColumns } = getColumns(categories);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(categories)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    if (result.isErr || !result.data[0]) return err();
    return ok(result.data[0]);
  }

  async update(id: number, input: WriteCategoryRequest): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .update(categories)
        .set(input)
        .where(and(eq(categories.groupId, this.groupId), eq(categories.id, id))),
    );

    if (result.isErr || result.data.meta.changes === 0) return err();
    return ok();
  }
  async delete(id: number): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(categories)
        .where(and(eq(categories.groupId, this.groupId), eq(categories.id, id))),
    );
    if (result.isErr || result.data.meta.changes === 0) return err();
    return ok();
  }
}
