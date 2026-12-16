import type { AppAutocompleteProvider } from "@/components/AppAutocomplete";
import { useQueryUsers, type User } from "./api/user";
import { useQueryFileFormats, type FileFormat } from "./api/fileFormat";

export const userAutocomplete: AppAutocompleteProvider<User> = {
  useQuery: useQueryUsers,
  display: (user) => [user.firstName, user.lastName].join(" ").trimEnd(),
};

export const fileFormatAutocomplete: AppAutocompleteProvider<FileFormat> = {
  useQuery: useQueryFileFormats,
  display: (fileFormat) => fileFormat.name,
};
