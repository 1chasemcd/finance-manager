import { useManagedDialogContext } from "./ManagedDialogContext";
import { createPortal } from "react-dom";

export function ManagedDialogTitle({ value }: { value: string }) {
  const { titleContainer } = useManagedDialogContext();
  if (!titleContainer) return null;
  return createPortal(value, titleContainer);
}
