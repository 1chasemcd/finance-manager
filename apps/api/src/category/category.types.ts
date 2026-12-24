export interface Category {
  id: number;
  name: string;
}

export type CategoryToWrite = Omit<Category, "id">;

export type DuplicateNameErr = "DuplicateNameErr";
export type InUseErr = "InUseErr";
