import type { Db } from "@/db/client";
import type { Batch, BatchToCreate } from "./batch.types";
import { err, match, ok, type Result } from "@finapp/result";
import { handleSqliteConstraintError } from "@/db/errors";
import { getColumns, sql } from "drizzle-orm";
import { batches } from "@/db/schema";
import type { GroupId } from "@/group/group.types";
import { never, required } from "@/core/helpers";

export interface BatchRepository {
  byId(id: number): Promise<Batch | undefined>;
  all(): Promise<Batch[]>;
  create(batch: BatchToCreate): Promise<Result<Batch>>;
}

export class BatchDrizzleRepository implements BatchRepository {
  constructor(
    private readonly db: Db,
    private readonly groupId: GroupId,
  ) {}

  byId(id: number) {
    return this.db.query.batches.findFirst({
      columns: { groupId: false },
      where: { groupId: this.groupId, id },
    });
  }

  all() {
    return this.db.query.batches.findMany({
      columns: { groupId: false },
      where: { groupId: this.groupId },
    });
  }

  async create(batch: BatchToCreate) {
    const { groupId: _, ...returningColumns } = getColumns(batches);

    const result = await handleSqliteConstraintError(() =>
      this.db
        .insert(batches)
        .values({
          groupId: this.groupId,
          ...batch,
          counter: sql<number>`
            (SELECT COALESCE(MAX(${sql.identifier(batches.counter.name)}), 0) + 1
            FROM ${batches}
            WHERE ${batches.groupId} = ${this.groupId})
          `,
        })
        .returning(returningColumns),
    );
    return match(result, {
      Ok: ([row]) => ok(required(row)),
      ForeignKeyErr: () => err(),
      Default: never,
    });
  }
}
