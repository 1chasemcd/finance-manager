import { type AppType } from "@finapp/api";
import { hc } from "hono/client";

export function createApiClient(
  baseUrl: string,
  options?: { headers: () => Record<string, string> },
) {
  return hc<AppType>(baseUrl, options);
}

export type { InferResponseType, InferRequestType } from "hono/client";
