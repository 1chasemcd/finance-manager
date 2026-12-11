import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ProblemDetails } from "./problem-details";
import { problemType } from "./problem-types";

export function problem<T extends ProblemDetails, U extends ContentfulStatusCode>(
  status: U,
  details: T,
): [T, U, Record<string, string>] {
  return [
    details,
    status,
    {
      "Content-Type": "application/problem+json",
    },
  ];
}

type IssueDetails = NonNullable<ProblemDetails["issues"]>;
export function validation<I extends IssueDetails>(issues: I) {
  return problem(400, {
    type: problemType.validation,
    title: "Validation Problem",
    detail: "One or more fields were invalid.",
    issues,
  });
}

export function notFound(resource: string) {
  return problem(404, {
    type: problemType.notfound,
    title: "Not Found",
    detail: `The specified ${resource} was not found.`,
  });
}

export function conflict() {
  return problem(409, {
    type: problemType.conflict,
    title: "Conflict",
    detail: "The requested operation would leave the system in an invalid state.",
  });
}

export function serverError() {
  return problem(500, {
    type: problemType.servererror,
    title: "Internal Server Error",
    detail: "An unexpected problem occurred while processing your request.",
  });
}
