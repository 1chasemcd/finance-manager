import { err, ok, type Result } from "@finapp/result";
import type { Batch, CreateBatchInput } from "./batch.types";
import type { Db } from "@/db/client";
import { batches } from "@/db/schema";
import { getColumns } from "drizzle-orm";
import { handleSqliteConstraintError } from "@/db/errors";
import type { BatchRepository } from "./batch.repository";

export class BatchDrizzleRepository implements BatchRepository {
  constructor(private readonly db: Db) {}

  byId(groupId: number, id: number): Promise<Batch | undefined> {
    return this.db.query.batches.findFirst({
      columns: { groupId: false },
      where: { groupId, id },
    });
  }

  all(groupId: number): Promise<Batch[]> {
    return this.db.query.batches.findMany({
      columns: { groupId: false },
      where: { groupId },
    });
  }

  async create(groupId: number, input: CreateBatchInput): Promise<Result<Batch>> {
    const { groupId: _, ...returningColumns } = getColumns(batches);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(batches)
        .values({ groupId, ...input })
        .returning(returningColumns),
    );

    if (result.isErr || !result.data[0]) return err();
    return ok(result.data[0]);
  }
}
