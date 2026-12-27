import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import z from "zod";
import config from "@finapp/zod-config";
import { appValidator } from "@/middleware/validator";

z.config(config);

export const schema = z.object({
  field1: z.string().max(5),
});

function setup() {
  const app = new Hono().post("/", appValidator("json", schema), (c) => {
    const value = c.req.valid("json");
    return c.json(value, 200);
  });

  return (body: object) =>
    app.request("/", {
      headers: [["Content-Type", "application/json"]],
      method: "post",
      body: JSON.stringify(body),
    });
}

describe("appValidator", () => {
  it("returns error for invalid request", async () => {
    const request = setup();
    const body = { field1: "123456" };
    const res = await request(body);
    expect(await res.json()).toEqual({
      title: "Validation Problem",
      detail: "One or more fields were invalid.",
      type: "urn:err:validation",
      issues: [
        {
          code: "too_big",
          message: "Must have at most 5 characters",
          path: ["field1"],
        },
      ],
    });
  });

  it("passes through for valid requests", async () => {
    const request = setup();
    const body = { field1: "12345" };
    const res = await request(body);
    expect(res.status).toEqual(200);
  });
});
