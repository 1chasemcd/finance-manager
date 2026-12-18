import { useQuery } from "@tanstack/react-query";
import { api, handleResponse } from ".";
import type { InferRequestType, InferResponseType } from "@finapp/client";

export const transactionQueryKey = ["transaction"] as const;

export type SearchTransactionsRequestInput = InferRequestType<typeof api.transaction.$get>["query"];
export type TransactionsResponse = InferResponseType<typeof api.transaction.$get, 200>;
export type Transaction = TransactionsResponse["transactions"][number];

export function useQueryTransactions(query: SearchTransactionsRequestInput) {
  return useQuery({
    queryKey: transactionQueryKey,
    queryFn: () => handleResponse(api.transaction.$get({ query })),
  });
}
