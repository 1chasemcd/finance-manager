import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useManagedDialogContext } from "./ManagedDialogContext";

export function ManagedDialogActions({ children }: { children: ReactNode }) {
  const { actionsContainer } = useManagedDialogContext();
  if (!actionsContainer) return null;
  return createPortal(children, actionsContainer);
}
