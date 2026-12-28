import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";
import { unwrapResponse } from "../test-utils/unwrap";
import type { TransactionQueryResponse } from "@/transaction/transaction.types";

const { app, register } = createAppHarness();

const user = { email: "transaction.user@example.com", name: "Transaction User" };

describe("/api/transaction", () => {
  it("returns emptry list when none exist", async () => {
    const token = await register(user);
    const authedApp = app.auth(token);

    expect(
      await unwrapResponse<TransactionQueryResponse>(
        authedApp.query("/api/transaction", { pagination: { page: 0, pageSize: 1 } }),
      ),
    ).toEqual({
      count: 0,
      transactions: [],
    });
  });

  it("accepts batchIds and budgetIds filters", async () => {
    const token = await register(user);
    const authedApp = app.auth(token);

    const response = await authedApp.query("/api/transaction", {
      pagination: { page: 0, pageSize: 1 },
      filter: { batchIds: [1, 2], budgetIds: [1, 2], categoryIds: [1, 2], sourceIds: [1, 2] },
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ count: 0, transactions: [] });
  });

  it("returns 404 for an unknown transaction id", async () => {
    const token = await register(user);
    const authedApp = app.auth(token);

    expect((await authedApp.get("/api/transaction/9999")).status).toBe(404);
  });
});
