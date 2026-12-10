type Urn = `urn:${string}`;

export interface ProblemDetails {
  type: Urn;
  title: string;
  detail?: string;
}
