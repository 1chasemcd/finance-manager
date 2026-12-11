const groupId = Symbol("groupId");
export type GroupId = number & { [groupId]: true };
