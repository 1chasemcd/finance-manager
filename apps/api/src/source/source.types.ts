export interface Source {
  id: number;
  name: string;
  archived: boolean;
  ownerId: number;
  fileFormatId: number | null;
}
export type SourceToWrite = Omit<Source, "id">;

export type DuplicateNameErr = "DuplicateNameErr";
export type InUseErr = "InUseErr";
