import type { Db } from "@/db/client";
import type { Batch, CreateBatchInput } from "./batch.types";
import { err, ok, type Result } from "@finapp/result";
import { handleSqliteConstraintError } from "@/db/errors";
import { getColumns } from "drizzle-orm";
import { batches } from "@/db/schema";
import type { GroupId } from "@/core/group-id";

export interface BatchRepository {
  byId(id: number): Promise<Batch | undefined>;
  all(): Promise<Batch[]>;
  create(input: CreateBatchInput): Promise<Result<Batch>>;
}

export class BatchDrizzleRepository implements BatchRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byId(id: number): Promise<Batch | undefined> {
    return this.db.query.batches.findFirst({
      columns: { groupId: false },
      where: { groupId: this.groupId, id },
    });
  }

  all(): Promise<Batch[]> {
    return this.db.query.batches.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(input: CreateBatchInput): Promise<Result<Batch>> {
    const { groupId: _, ...returningColumns } = getColumns(batches);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(batches)
        .values({ groupId: this.groupId, ...input })
        .returning(returningColumns),
    );

    if (result.isErr || !result.data[0]) return err();
    return ok(result.data[0]);
  }
}
