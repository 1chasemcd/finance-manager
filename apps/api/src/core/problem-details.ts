import type { ContentfulStatusCode } from "hono/utils/http-status";

type URN = `urn:${string}`;

interface IssueDetail {
  code: string;
  message: string;
  path: (string | symbol | number)[];
}

export interface ProblemDetails {
  type: URN;
  title: string;
  detail?: string;
  issues?: IssueDetail[];
}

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
