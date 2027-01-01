import { useEffect } from "react";
import { useManagedDialogContext } from "./ManagedDialogContext";

export function ManagedDialogTitle({ value }: { value: string }) {
  const { setTitle } = useManagedDialogContext();
  useEffect(() => setTitle(value), [setTitle, value]);
  return <></>;
}
