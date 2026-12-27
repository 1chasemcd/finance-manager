import { useQueryUsers, type User } from "./api/user";
import { useQueryFileFormats, type FileFormat } from "./api/fileFormat";
import { useQueryCategories, type Category } from "./api/category";
import { useQuerySources, type Source } from "./api/source";
import type { AppQueryOptions } from "./api";
import type { UseQueryResult } from "@tanstack/react-query";

export interface EntityDisplayProvider<T extends { id: number }> {
  useQuery: (options: AppQueryOptions<T>) => UseQueryResult<T[]>;
  display: (ent: T) => string;
}

export const userDisplayProvider: EntityDisplayProvider<User> = {
  useQuery: useQueryUsers,
  display: (row) => [row.firstName, row.lastName].join(" ").trimEnd(),
};

export const fileFormatDisplayProvider: EntityDisplayProvider<FileFormat> = {
  useQuery: useQueryFileFormats,
  display: (row) => row.name,
};

export const categoryDisplayProvider: EntityDisplayProvider<Category> = {
  useQuery: useQueryCategories,
  display: (row) => row.name,
};

export const sourceDisplayProvider: EntityDisplayProvider<Source> = {
  useQuery: useQuerySources,
  display: (row) => row.name,
};
