import type { CreateSourceRequest, UpdateSourceRequest } from "@finapp/schema";
import { type DuplicateNameErr, type InUseErr, type Source } from "./source.types";
import { err, match, ok, type Result } from "@finapp/result";
import type { Db } from "@/db/client";
import { sources } from "@/db/schema";
import { and, eq, getColumns } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";
import { invalidOperationErr, type InvalidOperationErr } from "@/core/invalid-operation";

const inUseErr = () => err("InUseErr");
const duplicateNameErr = () => err("DuplicateNameErr");

export interface SourceRepository {
  byId(id: number): Promise<Source | undefined>;
  all(): Promise<Source[]>;
  create(
    input: CreateSourceRequest,
  ): Promise<Result<Source, DuplicateNameErr | InvalidOperationErr>>;
  update(
    id: number,
    input: UpdateSourceRequest,
  ): Promise<Result<void, DuplicateNameErr | InvalidOperationErr>>;
  delete(id: number): Promise<Result<void, InUseErr | InvalidOperationErr>>;
}

export class SourceDrizzleRepository implements SourceRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byId(id: number) {
    return this.db.query.sources.findFirst({
      columns: { groupId: false },
      where: { groupId: this.groupId, id },
    });
  }

  all() {
    return this.db.query.sources.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: CreateSourceRequest) {
    const { groupId: _, ...returningColumns } = getColumns(sources);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(sources)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    return match(result, {
      Ok: ([row]) => ok(required(row)),
      UniqueErr: duplicateNameErr,
      ForeignKeyErr: invalidOperationErr,
      Default: never,
    });
  }

  async update(id: number, input: UpdateSourceRequest) {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .update(sources)
        .set(input)
        .where(and(eq(sources.groupId, this.groupId), eq(sources.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes > 0 ? ok() : invalidOperationErr()),
      UniqueErr: duplicateNameErr,
      ForeignKeyErr: invalidOperationErr,
      Default: never,
    });
  }

  async delete(id: number) {
    const result = await handleSqliteConstraintError(() =>
      this.db.delete(sources).where(and(eq(sources.groupId, this.groupId), eq(sources.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes ? ok() : invalidOperationErr()),
      ForeignKeyErr: inUseErr,
      Default: never,
    });
  }
}
