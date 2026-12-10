import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import z from "zod";
import { appValidator } from "@/core/validator";

export const schema = z.object({
  field1: z.string().max(5),
  field2: z.number().max(20),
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
    const body = { field1: "123456", field2: 15 };
    const res = await request(body);
    expect(await res.json()).toEqual({
      title: "Validation Problem",
      detail: "One or more fields were invalid",
      type: "urn:api:err:validation-problem",
      issues: [
        {
          code: "too_big",
          inclusive: true,
          maximum: 5,
          message: "Too big: expected string to have <=5 characters",
          origin: "string",
          path: ["field1"],
        },
      ],
    });
  });

  it("passes through for valid requests", async () => {
    const request = setup();
    const body = { field1: "12345", field2: 15 };
    const res = await request(body);
    expect(res.status).toEqual(200);
  });
});
