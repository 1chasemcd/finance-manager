import type { AppAutocompleteProvider } from "@/components/AppAutocomplete";
import { useQueryUsers, type User } from "./api/user";
import { useQueryFileFormats, type FileFormat } from "./api/fileFormat";
import { useQueryCategories, type Category } from "./api/category";
import { useQuerySources, type Source } from "./api/source";

export const userAutocomplete: AppAutocompleteProvider<User> = {
  useQuery: useQueryUsers,
  display: (row) => [row.firstName, row.lastName].join(" ").trimEnd(),
};

export const fileFormatAutocomplete: AppAutocompleteProvider<FileFormat> = {
  useQuery: useQueryFileFormats,
  display: (row) => row.name,
};

export const categoryAutocomplete: AppAutocompleteProvider<Category> = {
  useQuery: useQueryCategories,
  display: (row) => row.name,
};

export const sourceAutocomplete: AppAutocompleteProvider<Source> = {
  useQuery: useQuerySources,
  display: (row) => row.name,
};
