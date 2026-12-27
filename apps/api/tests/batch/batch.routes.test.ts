import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";

const { app, register } = createAppHarness();
const user = { email: "user@example.com", name: "Category Pattern User" };

describe("/api/batch", () => {
  it("returns empty array when there are no batches", async () => {
    const token = await register(user);
    const response = await app.auth(token).get("/api/batch");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});
