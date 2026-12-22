import type z from "zod";

const config: Partial<z.core.$ZodConfig> = {
  customError: (issue) => {
    if (issue.code === "too_small" && issue.origin === "string") {
      if (issue.minimum === 1) return "Field is required";
      return `Must have at least ${issue.minimum.toString()} characters`;
    }

    if (issue.code === "too_big" && issue.origin === "string") {
      return `Must have at most ${issue.maximum.toString()} character${issue.maximum === 1 ? "" : "s"}`;
    }

    if (issue.code === "invalid_type" && (issue.input === null || issue.input === undefined))
      return "Field is required";

    return undefined;
  },
};

export default config;
