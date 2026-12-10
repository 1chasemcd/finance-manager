import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";
import { unwrapResponse } from "../test-utils/unwrap";

const { app, register } = createAppHarness();
const user = { email: "user@example.com", name: "Category Pattern User" };

describe("/api/categorypattern", () => {
  it("enables crud operations on category pattern", async () => {
    const token = await register(user);
    const authedApp = app.auth(token);
    expect(await unwrapResponse(authedApp.get("/api/categorypattern"))).toEqual([]);

    // TODO test more once we're able to add categories
  });
});
