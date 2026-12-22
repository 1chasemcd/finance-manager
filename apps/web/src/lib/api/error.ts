interface IssueDetail {
  code: string;
  message: string;
  path: (string | number)[];
}

export interface ProblemDetails {
  type: string;
  title: string;
  detail?: string;
  issues?: IssueDetail[];
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public problem: ProblemDetails,
  ) {
    super(problem.detail ?? problem.title);
  }
}
