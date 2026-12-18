import { useQuery } from "@tanstack/react-query";
import { api, handleResponse } from ".";
import type { InferRequestType, InferResponseType } from "@finapp/client";

export const transactionQueryKey = ["transaction"] as const;

export type SearchTransactionsRequestInput = InferRequestType<
  typeof api.transaction.$query
>["json"];
export type TransactionsResponse = InferResponseType<typeof api.transaction.$query, 200>;
export type Transaction = TransactionsResponse["transactions"][number];

export function useQueryTransactions(json: SearchTransactionsRequestInput) {
  return useQuery({
    queryKey: [...transactionQueryKey, json],
    queryFn: () => handleResponse(api.transaction.$query({ json })),
  });
}
