import { useQueryUsers, type User } from "./api/user";
import { useQueryFileFormats, type FileFormat } from "./api/fileFormat";
import { useQueryCategories, type Category } from "./api/category";
import { useQuerySources, type Source } from "./api/source";
import type { AppQueryOptions } from "./api";
import type { UseQueryResult } from "@tanstack/react-query";
import { useQueryBudgets, type Budget } from "./api/budget";
import { useQueryBatchs, type Batch } from "./api/batch";
import dayjs from "dayjs";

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

export const batchDisplayProvider: EntityDisplayProvider<Batch> = {
  useQuery: useQueryBatchs,
  display: (row) =>
    `${row.type === "manual" ? "M" : "U"}-${row.counter.toString().padStart(5, "0")} - ${dayjs(row.createdAt).format("MM/DD/YYYY")}`,
};

export const budgetDisplayProvider: EntityDisplayProvider<Budget> = {
  useQuery: useQueryBudgets,
  display: (row) => row.name,
};
