import type { CreateSourceRequest, UpdateSourceRequest } from "@finapp/schema";
import { type Conflict, type DuplicateName, type NotFound, type Source } from "./source.types";
import { err, match, ok, type Result } from "@finapp/result";
import type { Db } from "@/db/client";
import { sources } from "@/db/schema";
import { and, eq, getColumns } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { GroupId } from "@/core/group-id";

const conflict = () => err("Conflict");
const duplicateName = () => err("DuplicateName");
const notFound = () => err("NotFound");

export interface SourceRepository {
  byId(id: number): Promise<Source | undefined>;
  all(): Promise<Source[]>;
  create(input: CreateSourceRequest): Promise<Result<Source, Conflict | DuplicateName>>;
  update(
    id: number,
    input: UpdateSourceRequest,
  ): Promise<Result<void, NotFound | Conflict | DuplicateName>>;
  delete(id: number): Promise<Result<void, NotFound | Conflict>>;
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

  async create(input: CreateSourceRequest): Promise<Result<Source, Conflict | DuplicateName>> {
    const { groupId: _, ...returningColumns } = getColumns(sources);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(sources)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    return match(result, {
      Ok: ([row]) => (row ? ok(row) : conflict()),
      ForeignKeyError: conflict,
      UniqueError: duplicateName,
      NotNullError: conflict,
    });
  }

  async update(
    id: number,
    input: UpdateSourceRequest,
  ): Promise<Result<void, NotFound | Conflict | DuplicateName>> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .update(sources)
        .set(input)
        .where(and(eq(sources.groupId, this.groupId), eq(sources.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes ? ok() : notFound()),
      ForeignKeyError: conflict,
      UniqueError: duplicateName,
      NotNullError: conflict,
    });
  }

  async delete(id: number): Promise<Result<void, NotFound | Conflict>> {
    const result = await handleSqliteConstraintError(() =>
      this.db.delete(sources).where(and(eq(sources.groupId, this.groupId), eq(sources.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes ? ok() : notFound()),
      ForeignKeyError: conflict,
      UniqueError: conflict,
      NotNullError: conflict,
    });
  }
}
