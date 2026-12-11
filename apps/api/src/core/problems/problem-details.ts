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
