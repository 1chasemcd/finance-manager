import type { ContentfulStatusCode } from "hono/utils/http-status";

type URN = `urn:${string}`;
type URNCollection = Readonly<Record<string, URN | Readonly<Record<string, URN>>>>;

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

export const PT = {
  validation: "urn:err:validation",
  servererror: "urn:err:server-error",
  invalidoperation: "urn:err:invalid-operation",

  auth: {
    invalidcredentials: "urn:err:auth:invalid-credentials",
    idp: "urn:err:auth:idp",
    missingemail: "urn:err:auth:missing-email",
  },

  invite: { error: "urn:err:invite:error" },
  source: {
    duplicatename: "urn:err:source:duplicate-name",
    inuse: "urn:err:source:in-use",
  },
  category: {
    duplicatename: "urn:err:category:duplicate-name",
    duplicatepattern: "urn:err:category:duplicate-pattern",
  },
  fileformat: { duplicatename: "urn:err:fileformat:duplicate-name" },
} satisfies URNCollection;

export function problemResponse<
  const T extends ProblemDetails,
  const U extends ContentfulStatusCode,
>(status: U, details: T) {
  return [
    details,
    status,
    {
      "Content-Type": "application/problem+json",
    } as const,
  ] as const;
}
