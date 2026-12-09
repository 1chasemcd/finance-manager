import type { CreateSourceRequest, UpdateSourceRequest } from "@finapp/schema";
import type { Source } from "./source.types";
import { err, ok, type Result } from "@finapp/result";
import type { Db } from "@/db/client";
import { sources } from "@/db/schema";
import { and, eq, getColumns } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/core/group-id";

export interface SourceRepository {
  byId(id: number): Promise<Source | undefined>;
  all(): Promise<Source[]>;
  create(input: CreateSourceRequest): Promise<Result<Source>>;
  update(id: number, input: UpdateSourceRequest): Promise<Result>;
  delete(id: number): Promise<Result>;
}

export class SourceDrizzleRepository implements SourceRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byId(id: number): Promise<Source | undefined> {
    return this.db.query.sources.findFirst({
      columns: { groupId: false },
      where: { groupId: this.groupId, id },
    });
  }

  all(): Promise<Source[]> {
    return this.db.query.sources.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: CreateSourceRequest): Promise<Result<Source>> {
    const { groupId: _, ...returningColumns } = getColumns(sources);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(sources)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    if (result.isErr || !result.data[0]) return err();
    return ok(result.data[0]);
  }

  async update(id: number, input: UpdateSourceRequest): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .update(sources)
        .set(input)
        .where(and(eq(sources.groupId, this.groupId), eq(sources.id, id))),
    );

    if (result.isErr || result.data.meta.changes === 0) return err();
    return ok();
  }

  async delete(id: number): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db.delete(sources).where(and(eq(sources.groupId, this.groupId), eq(sources.id, id))),
    );
    if (result.isErr || result.data.meta.changes === 0) return err();
    return ok();
  }
}
