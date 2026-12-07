import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";
import { unwrapResponse } from "../test-utils/unwrap";
import type { Category } from "@/categories/category.types";

const { app, register } = createAppHarness();
const user = { email: "category.user@example.com", name: "Category User" };

describe("/api/category", () => {
  it("enables crud operations on category", async () => {
    const token = await register(user);
    const userApp = app.auth(token);

    expect(await unwrapResponse<Category[]>(userApp.get("/api/category"))).toEqual([]);

    // TODO test more once endpoints for creating category are available
  });
});
