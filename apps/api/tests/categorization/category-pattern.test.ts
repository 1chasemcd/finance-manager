import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";
import { unwrapResponse } from "../test-utils/unwrap";
import type { Category } from "@/category/category.types";
import type { CategoryPattern } from "@/categorization/category-pattern.types";

const { app, register } = createAppHarness();
const user = { email: "user@example.com", name: "Category Pattern User" };

describe("/api/categorypattern", () => {
  it("enables crud operations on category pattern", async () => {
    const token = await register(user);
    const authedApp = app.auth(token);
    const getAll = () => unwrapResponse(authedApp.get("/api/categorypattern"));
    expect(await getAll()).toEqual([]);

    const { id: categoryId } = await unwrapResponse<Category>(
      authedApp.post("/api/category", { name: "Groceries", type: "observed" }),
    );

    const created = await unwrapResponse<CategoryPattern>(
      authedApp.post("/api/categorypattern", {
        pattern: "City Market",
        categoryId,
      }),
    );

    expect(await getAll()).toEqual([created]);

    const response = await authedApp.delete(`/api/categorypattern/${created.id.toString()}`);
    expect(response.ok).toBe(true);
    expect(await getAll()).toEqual([]);
  });
});
