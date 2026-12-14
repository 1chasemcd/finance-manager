import { createApiClient } from "@finapp/client";
import { ApiError } from "./error";
import type { ProblemDetails } from "@finapp/schema";

export const api = createApiClient("/").api;

type ContentfulSuccessStatusCode = 200 | 201 | 202 | 203 | 206 | 207 | 208 | 226;
type ContentlessSuccessStatusCode = 204 | 205;

interface OkResponse<T> {
  body: unknown;
  json(): Promise<T>;
  ok: true;
  status: ContentfulSuccessStatusCode;
}

interface NoContentResponse {
  body: unknown;
  ok: true;
  status: ContentlessSuccessStatusCode;
}

interface ProblemResponse {
  body: unknown;
  json(): Promise<ProblemDetails>;
  ok: false;
  status: number & Omit<number, ContentfulSuccessStatusCode | ContentlessSuccessStatusCode>;
}

export async function handleResponse(
  responsePromise: Promise<NoContentResponse | ProblemResponse>,
): Promise<void>;
export async function handleResponse<T>(
  responsePromise: Promise<OkResponse<T> | ProblemResponse>,
): Promise<T>;
export async function handleResponse<T>(
  responsePromise: Promise<OkResponse<T> | NoContentResponse | ProblemResponse>,
) {
  const response = await responsePromise;
  if (!response.ok) {
    const data = await response.json();
    throw new ApiError(response.status, data);
  }
  if (!response.body) return;
  return (response as OkResponse<T>).json();
}
