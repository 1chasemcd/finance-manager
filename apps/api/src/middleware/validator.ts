import { problemResponse, PT } from "@/core/problems";
import { zValidator } from "@hono/zod-validator";
import type { ValidationTargets } from "hono";
import type { z } from "zod";

export const appValidator = <T extends z.ZodType, Target extends keyof ValidationTargets>(
  target: Target,
  schema: T,
) =>
  zValidator(target, schema, (result, c) => {
    if (result.success) return;
    return c.json(
      ...problemResponse(400, {
        type: PT.validation,
        title: "Validation Problem",
        detail: "One or more fields were invalid.",
        issues: result.error.issues.map(({ code, message, path }) => ({
          code,
          message,
          path: path.map((p) => (typeof p === "symbol" ? p.description : p)) as (string | number)[],
        })),
      }),
    );
  });
