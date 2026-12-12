import { err, match, ok, type Result } from "@finapp/result";
import type { DuplicateNameErr, FileFormat } from "./file-format.types";
import type { WriteFileFormatRequest } from "@finapp/schema";
import type { Db } from "@/db/client";
import { handleSqliteConstraintError } from "@/db/errors";
import { fileFormats } from "@/db/schema";
import { getColumns, and, eq } from "drizzle-orm";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";
import { invalidOperationErr, type InvalidOperationErr } from "@/core/invalid-operation";

const duplicateNameErr = () => err("DuplicateNameErr");

export interface FileFormatRepository {
  all(): Promise<FileFormat[]>;
  byId(id: number): Promise<FileFormat | undefined>;
  create(input: WriteFileFormatRequest): Promise<Result<FileFormat, DuplicateNameErr>>;
  update(
    id: number,
    input: WriteFileFormatRequest,
  ): Promise<Result<void, DuplicateNameErr | InvalidOperationErr>>;
  delete(id: number): Promise<Result>;
}

export class FileFormatDrizzleRepository implements FileFormatRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byId(id: number) {
    return this.db.query.fileFormats.findFirst({
      columns: { groupId: false },
      where: { groupId: this.groupId, id },
    });
  }

  all() {
    return this.db.query.fileFormats.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: WriteFileFormatRequest) {
    const { groupId: _, ...returningColumns } = getColumns(fileFormats);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(fileFormats)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    return match(result, {
      Ok: ([row]) => ok(required(row)),
      UniqueErr: duplicateNameErr,
      Default: never,
    });
  }

  async update(id: number, input: WriteFileFormatRequest) {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .update(fileFormats)
        .set(input)
        .where(and(eq(fileFormats.groupId, this.groupId), eq(fileFormats.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes > 0 ? ok() : invalidOperationErr()),
      UniqueErr: duplicateNameErr,
      Default: never,
    });
  }
  async delete(id: number) {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(fileFormats)
        .where(and(eq(fileFormats.groupId, this.groupId), eq(fileFormats.id, id))),
    );

    return match(result, {
      Ok: ({ meta }) => (meta.changes > 0 ? ok() : err()),
      Default: never,
    });
  }
}
