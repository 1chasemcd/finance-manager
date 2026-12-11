export interface Source {
  id: number;
  name: string;
  archived: boolean;
  ownerId: number;
  fileFormatId: number | null;
}

export type NotFound = "NotFound";
export type DuplicateName = "DuplicateName";
export type Conflict = "Conflict";
