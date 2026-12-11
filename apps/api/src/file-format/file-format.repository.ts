import { err, ok, type Result } from "@finapp/result";
import type { FileFormat } from "./file-format.types";
import type { WriteFileFormatRequest } from "@finapp/schema";
import type { Db } from "@/db/client";
import { handleSqliteConstraintError } from "@/db/errors";
import { fileFormats } from "@/db/schema";
import { getColumns, and, eq } from "drizzle-orm";
import type { GroupId } from "@/group/group.types";

export interface FileFormatRepository {
  all(): Promise<FileFormat[]>;
  byId(id: number): Promise<FileFormat | undefined>;
  create(input: WriteFileFormatRequest): Promise<Result<FileFormat>>;
  update(id: number, input: WriteFileFormatRequest): Promise<Result>;
  delete(id: number): Promise<Result>;
}

export class FileFormatDrizzleRepository implements FileFormatRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byId(id: number): Promise<FileFormat | undefined> {
    return this.db.query.fileFormats.findFirst({
      columns: { groupId: false },
      where: { groupId: this.groupId, id },
    });
  }

  all(): Promise<FileFormat[]> {
    return this.db.query.fileFormats.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: WriteFileFormatRequest): Promise<Result<FileFormat>> {
    const { groupId: _, ...returningColumns } = getColumns(fileFormats);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(fileFormats)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    if (result.isErr || !result.data[0]) return err();
    return ok(result.data[0]);
  }

  async update(id: number, input: WriteFileFormatRequest): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .update(fileFormats)
        .set(input)
        .where(and(eq(fileFormats.groupId, this.groupId), eq(fileFormats.id, id))),
    );

    if (result.isErr || result.data.meta.changes === 0) return err();
    return ok();
  }
  async delete(id: number): Promise<Result> {
    const result = await handleSqliteConstraintError(() =>
      this.db
        .delete(fileFormats)
        .where(and(eq(fileFormats.groupId, this.groupId), eq(fileFormats.id, id))),
    );
    if (result.isErr || result.data.meta.changes === 0) return err();
    return ok();
  }
}
