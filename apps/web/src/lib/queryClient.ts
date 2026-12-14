import { MutationCache, QueryClient } from "@tanstack/react-query";
import { ApiError } from "./api/error";
import { toast } from "./toast";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
      refetchInterval: false,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (error instanceof ApiError && error.status >= 400) {
        if (mutation.meta?.suppressErrorBehavior) return;

        toast.error(error.problem.detail ?? "Something went wrong");
      }
    },
  }),
});
