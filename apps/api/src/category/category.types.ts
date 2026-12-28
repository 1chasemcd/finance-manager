export const categoryTypeOptions = ["residual", "estimate", "observed"] as const;

export interface Category {
  id: number;
  name: string;
  type: (typeof categoryTypeOptions)[number];
}

export type CategoryToCreate = Omit<Category, "id">;
export type CategoryToUpdate = Omit<Category, "id" | "type">;

export type DuplicateNameErr = "DuplicateNameErr";
export type InUseErr = "InUseErr";
