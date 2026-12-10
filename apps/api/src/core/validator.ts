import { zValidator } from "@hono/zod-validator";
import type { ValidationTargets } from "hono";
import type { z, ZodError } from "zod";
import type { ProblemDetails } from "./problem-details";

export const appValidator = <T extends z.ZodType, Target extends keyof ValidationTargets>(
  target: Target,
  schema: T,
) =>
  zValidator(target, schema, (result, c) => {
    if (result.success) return undefined;
    return c.json(
      {
        type: "urn:api:err:validation-problem",
        title: "Validation Problem",
        detail: "One or more fields were invalid",
        issues: result.error.issues,
      } as ProblemDetails & { issues: ZodError["issues"] },
      400,
    );
  });
