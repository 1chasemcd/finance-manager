import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { BatchService } from "@/batch/batch.service";
import { batchRoutes } from "@/batch/batch.routes";
import type { AppEnv } from "@/core/router";
import { createInMemoryDataHarness } from "../test-utils/inmemory-data-harness";

function setup() {
  const {
    repos: { batches },
    seeds: { seedBatch },
  } = createInMemoryDataHarness();
  const batchService = new BatchService(batches);

  const app = new Hono<AppEnv>()
    .use(async (c, next) => {
      c.set("batchService", () => batchService);
      await next();
    })
    .route("/batch", batchRoutes);

  return { app, seedBatch };
}

describe("GET /batch", () => {
  it("returns all batches", async () => {
    const { app, seedBatch } = setup();
    const b1 = await seedBatch();
    const b2 = await seedBatch();

    const response = await app.request("/batch");

    expect(response.status).toBe(200);
    const body = await response.json<{ id: number; type: string }[]>();
    expect(body.map((b) => b.id).sort()).toEqual([b1.id, b2.id].sort());
    expect(body.map((b) => b.type)).toEqual([b1.type, b2.type]);
  });

  it("returns empty array when there are no batches", async () => {
    const { app } = setup();

    const response = await app.request("/batch");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});
