import type { CreateSourceRequest, UpdateSourceRequest } from "@finapp/schema";
import { type DuplicateName, type InUse, type Source } from "./source.types";
import { err, match, ok, type Result } from "@finapp/result";
import type { Db } from "@/db/client";
import { sources } from "@/db/schema";
import { and, eq, getColumns } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";

const inUse = () => err("InUse");
const duplicateName = () => err("DuplicateName");

export interface SourceRepository {
  byId(id: number): Promise<Source | undefined>;
  all(): Promise<Source[]>;
  create(input: CreateSourceRequest): Promise<Result<Source, DuplicateName>>;
  update(id: number, input: UpdateSourceRequest): Promise<Result<void, DuplicateName>>;
  delete(id: number): Promise<Result<void, InUse>>;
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

  async create(input: CreateSourceRequest): Promise<Result<Source, DuplicateName>> {
    const { groupId: _, ...returningColumns } = getColumns(sources);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(sources)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    return match(result, {
      Ok: ([row]) => ok(required(row)),
      UniqueError: duplicateName,
      Default: never,
    });
  }

  async update(id: number, input: UpdateSourceRequest): Promise<Result<void, DuplicateName>> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .update(sources)
        .set(input)
        .where(and(eq(sources.groupId, this.groupId), eq(sources.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes ? ok() : never()),
      UniqueError: duplicateName,
      Default: never,
    });
  }

  async delete(id: number): Promise<Result<void, InUse>> {
    const result = await handleSqliteConstraintError(() =>
      this.db.delete(sources).where(and(eq(sources.groupId, this.groupId), eq(sources.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes ? ok() : never()),
      ForeignKeyError: inUse,
      Default: never,
    });
  }
}
