import { describe, expect, it } from "vitest";
import { createAppHarness } from "../test-utils/app-harness";
import { unwrapResponse } from "../test-utils/unwrap";
import type { Source } from "@/source/source.types";
import type { User } from "@/user/user.types";

const { app, register } = createAppHarness();

const alice = { email: "alice@example.com", name: "Alice Smith" };

describe("/api/source", () => {
  it("enables crud operations on source", async () => {
    const aliceToken = await register(alice);
    const aliceApp = app.auth(aliceToken);

    const ownerId = (await unwrapResponse<User[]>(aliceApp.get("/api/user")))[0]?.id;

    expect(await unwrapResponse<Source[]>(aliceApp.get("/api/source"))).toEqual([]);

    const added = await unwrapResponse<Source>(
      aliceApp.post("/api/source", {
        name: "Test",
        fileFormatId: null,
        ownerId,
      }),
    );

    expect(added).toEqual({
      id: added.id,
      name: "Test",
      archived: false,
      ownerId,
      fileFormatId: null,
    });

    expect(await unwrapResponse<Source[]>(aliceApp.get("/api/source"))).toEqual([added]);

    const updateResponse = await aliceApp.put(`/api/source/${added.id.toString()}`, {
      name: "Name Updated",
      archived: true,
      ownerId,
      fileFormatId: null,
    });

    expect(updateResponse.status).toBe(200);
    expect(await updateResponse.json<Source>()).toEqual({
      id: added.id,
      name: "Name Updated",
      archived: true,
      ownerId,
      fileFormatId: null,
    });

    const [updated] = await unwrapResponse<Source[]>(aliceApp.get(`/api/source`));
    expect(updated).toEqual({
      id: added.id,
      name: "Name Updated",
      archived: true,
      ownerId,
      fileFormatId: null,
    });

    expect((await aliceApp.delete(`/api/source/${added.id.toString()}`)).status).toBe(204);
    expect(await unwrapResponse<Source[]>(aliceApp.get("/api/source"))).toEqual([]);
  });
});
