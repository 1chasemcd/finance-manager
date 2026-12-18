import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";
import type { TransactionList } from "@/transaction/transaction.types";
import { unwrapResponse } from "../test-utils/unwrap";

const { app, register } = createAppHarness();

const user = { email: "transaction.user@example.com", name: "Transaction User" };

describe("/api/transaction", () => {
  it("returns emptry list when none exist", async () => {
    const token = await register(user);
    const authedApp = app.auth(token);

    expect(
      await unwrapResponse<TransactionList>(
        authedApp.query("/api/transaction", { pagination: { page: 0, pageSize: 1 } }),
      ),
    ).toEqual({
      count: 0,
      transactions: [],
    });
  });

  it("returns 404 for an unknown transaction id", async () => {
    const token = await register(user);
    const authedApp = app.auth(token);

    expect((await authedApp.get("/api/transaction/9999")).status).toBe(404);
  });
});
