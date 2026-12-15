import type { AppAutocompleteProvider } from "@/components/AppAutocomplete";
import { useQueryUsers, type User } from "./api/user";

export const userAutocomplete: AppAutocompleteProvider<User> = {
  useQuery: useQueryUsers,
  display: (user) => [user.firstName, user.lastName].join(" ").trimEnd(),
};
