import type { ProblemDetails } from "@finapp/schema";

export class ApiError extends Error {
  constructor(
    public status: number,
    public problem: ProblemDetails,
  ) {
    super(problem.detail ?? problem.title);
  }
}
