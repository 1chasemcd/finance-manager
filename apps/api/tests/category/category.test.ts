import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";
import { unwrapResponse } from "../test-utils/unwrap";
import type { Category } from "@/category/category.types";

const { app, register } = createAppHarness();
const user = { email: "category.user@example.com", name: "Category User" };

describe("/api/category", () => {
  it("enables crud operations on category", async () => {
    const token = await register(user);
    const userApp = app.auth(token);
    const getAll = () => unwrapResponse<Category[]>(userApp.get("/api/category"));

    expect(await getAll()).toEqual([]);

    const created = await unwrapResponse<Category>(
      userApp.post("/api/category", { name: "Groceries", type: "estimate" }),
    );
    expect(created).toEqual({ id: created.id, name: "Groceries", type: "estimate" });
    expect(await getAll()).toEqual([{ id: created.id, name: "Groceries", type: "estimate" }]);

    const updated = await unwrapResponse<Category>(
      userApp.put(`/api/category/${created.id.toString()}`, { name: "Automotive" }),
    );
    expect(updated).toEqual({ id: created.id, name: "Automotive", type: "estimate" });
    expect(await getAll()).toEqual([{ id: created.id, name: "Automotive", type: "estimate" }]);

    const deleteResponse = await userApp.delete(`/api/category/${created.id.toString()}`);
    expect(deleteResponse.ok).toBe(true);
    expect(await getAll()).toEqual([]);
  });
});
