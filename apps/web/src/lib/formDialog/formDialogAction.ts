import { Children, isValidElement, type ElementType, type ReactNode } from "react";

const actionComponents = new Set<ElementType>();

function processChildren(children: ReactNode, toRetrieve: "actions" | "body") {
  const childArray = Children.toArray(children);

  return childArray.filter(
    (child) =>
      isValidElement(child) &&
      typeof child.type !== "string" &&
      actionComponents.has(child.type) === (toRetrieve === "actions"),
  );
}

export const retrieveActions = (children: ReactNode) => processChildren(children, "actions");
export const retrieveBody = (children: ReactNode) => processChildren(children, "body");

export function formDialogAction<T extends ElementType>(Component: T): T {
  actionComponents.add(Component);
  return Component;
}
