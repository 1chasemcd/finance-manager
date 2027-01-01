import { useEffect, type ReactNode } from "react";
import { useManagedDialogContext } from "./ManagedDialogContext";

export function ManagedDialogActions({ children }: { children: ReactNode }) {
  const { setActions } = useManagedDialogContext();
  useEffect(() => setActions(children), [setActions, children]);
  return <></>;
}
