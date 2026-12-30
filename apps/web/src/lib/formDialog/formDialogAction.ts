import { Children, isValidElement, type ElementType, type ReactNode } from "react";

const ACTION_MARKER = Symbol("formDialogAction");

type WithFlag<T extends ElementType> = T & { [ACTION_MARKER]: true };

export function formDialogAction<T extends ElementType>(Component: T): WithFlag<T> {
  return Object.assign(Component, { [ACTION_MARKER]: true as const });
}

function isActionComponent(type: unknown): boolean {
  return (
    (typeof type === "function" || (typeof type === "object" && type !== null)) &&
    (type as { [ACTION_MARKER]?: boolean })[ACTION_MARKER] === true
  );
}

function processChildren(children: ReactNode, toRetrieve: "actions" | "body") {
  return Children.toArray(children).filter((child) => {
    const isAction = isValidElement(child) && isActionComponent(child.type);
    return (toRetrieve === "actions") == isAction;
  });
}

export const retrieveActions = (children: ReactNode) => processChildren(children, "actions");
export const retrieveBody = (children: ReactNode) => processChildren(children, "body");
