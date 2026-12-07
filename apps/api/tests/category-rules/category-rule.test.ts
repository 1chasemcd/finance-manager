import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";
import { unwrapResponse } from "../test-utils/unwrap";

const { app, register } = createAppHarness();
const user = { email: "user@example.com", name: "Category Rule User" };

describe("/api/categoryrule", () => {
  it("enables crud operations on category rule", async () => {
    const token = await register(user);
    const authedApp = app.auth(token);
    expect(await unwrapResponse(authedApp.get("/api/categoryrule"))).toEqual([]);

    // TODO test more once we're able to add categories
  });
});
