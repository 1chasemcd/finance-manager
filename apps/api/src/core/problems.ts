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

export const PT = Object.freeze({
  validation: "urn:err:validation",
  servererror: "urn:err:server-error",

  auth_invalidcredentials: "urn:err:auth:invalid-credentials",
  auth_idpproblem: "urn:err:auth:idp-problem",
  auth_missingemail: "urn:err:auth:missing-email",

  invite_error: "urn:err:invite:error",

  source_duplicatename: "urn:err:source:duplicate-name",
  source_inuse: "urn:err:source:in-use",

  category_duplicatename: "urn:err:category:duplicate-name",
  category_duplicatepattern: "urn:err:category:duplicate-pattern",
});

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
