import { zValidator } from "@hono/zod-validator";
import type { ValidationTargets } from "hono";
import type { z } from "zod";
import { problem } from "./problem-details";
import { problemType } from "./problem-types";

export const appValidator = <T extends z.ZodType, Target extends keyof ValidationTargets>(
  target: Target,
  schema: T,
) =>
  zValidator(target, schema, (result, c) => {
    if (result.success) return undefined;
    return c.json(
      ...problem(400, {
        type: problemType.validation,
        title: "Validation Problem",
        detail: "One or more fields were invalid",
        issues: result.error.issues,
      }),
    );
  });
