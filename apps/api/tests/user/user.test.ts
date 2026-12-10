import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";
import { unwrapResponse } from "../test-utils/unwrap";
import type { User } from "@/users/user.types";

const { app, register } = createAppHarness();

const alice = { email: "alice@example.com", name: "Alice Smith" };

describe("/api/user", () => {
  it("allows retrieval of all users in group", async () => {
    const token = await register(alice);
    const response = await unwrapResponse<User[]>(app.auth(token).get("/api/user"));

    expect(response).toEqual([
      {
        id: response[0]?.id,
        firstName: "Alice",
        lastName: "Smith",
        email: "alice@example.com",
      },
    ]);
  });
});
