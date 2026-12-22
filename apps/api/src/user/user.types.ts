export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  subject: string;
  groupId: number;
}

export type UserToCreate = Omit<User, "id">;
