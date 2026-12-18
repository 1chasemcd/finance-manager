import { createApiClient } from "@finapp/client";
import { ApiError } from "./error";
import type { ProblemDetails } from "@finapp/schema";
import type { useQuery } from "@tanstack/react-query";

export const api = createApiClient("/").api;

export type AppQueryOptions<T> = Omit<Parameters<typeof useQuery<T[]>>[0], "queryKey" | "queryFn">;

type ContentfulSuccessStatusCode = 200 | 201 | 202 | 203 | 206 | 207 | 208 | 226;
type ContentlessSuccessStatusCode = 204 | 205;

interface OkResponse<T> {
  json(): Promise<T>;
  ok: true;
  status: ContentfulSuccessStatusCode;
}

interface NoContentResponse {
  ok: true;
  status: ContentlessSuccessStatusCode;
}

interface ProblemResponse {
  json(): Promise<ProblemDetails>;
  ok: false;
  status: number & Omit<number, ContentfulSuccessStatusCode | ContentlessSuccessStatusCode>;
}

function isNoContentResponse(response: { status: number }): response is NoContentResponse {
  return response.status === 204 || response.status === 205;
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
  if (isNoContentResponse(response)) return;
  return response.json();
}
