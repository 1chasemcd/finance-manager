import { err, match, ok, type Result } from "@finapp/result";
import type { Category, DuplicateName, InUse } from "./category.types";
import type { WriteCategoryRequest } from "@finapp/schema";
import type { Db } from "@/db/client";
import { handleSqliteConstraintError } from "@/db/errors";
import { categories } from "@/db/schema";
import { getColumns, and, eq } from "drizzle-orm";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";

const duplicateName = () => err("DuplicateName");
const inUse = () => err("InUse");

export interface CategoryRepository {
  all(): Promise<Category[]>;
  byId(id: number): Promise<Category | undefined>;
  create(input: WriteCategoryRequest): Promise<Result<Category, DuplicateName>>;
  update(id: number, input: WriteCategoryRequest): Promise<Result<void, DuplicateName>>;
  delete(id: number): Promise<Result<void, InUse>>;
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

  async create(input: WriteCategoryRequest): Promise<Result<Category, DuplicateName>> {
    const { groupId: _, ...returningColumns } = getColumns(categories);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(categories)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    return match(result, {
      Ok: ([row]) => ok(required(row)),
      UniqueError: duplicateName,
      Default: never,
    });
  }

  async update(id: number, input: WriteCategoryRequest): Promise<Result<void, DuplicateName>> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .update(categories)
        .set(input)
        .where(and(eq(categories.groupId, this.groupId), eq(categories.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes === 1 ? ok() : never()),
      UniqueError: duplicateName,
      Default: never,
    });
  }
  async delete(id: number): Promise<Result<void, InUse>> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(categories)
        .where(and(eq(categories.groupId, this.groupId), eq(categories.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes === 1 ? ok() : never()),
      ForeignKeyError: inUse,
      Default: never,
    });
  }
}
