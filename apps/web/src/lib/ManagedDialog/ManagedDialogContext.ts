import { createContext, useContext } from "react";

interface ManagedDialogContextValue {
  titleContainer: HTMLElement | null;
  actionsContainer: HTMLElement | null;
}

const ManagedDialogContext = createContext<ManagedDialogContextValue | undefined>(undefined);

export const ManagedDialogContextProvider = ManagedDialogContext.Provider;

export function useManagedDialogContext() {
  const context = useContext(ManagedDialogContext);

  if (context === undefined) {
    throw new Error("useManagedDialogContext must be used within ManagedDialogContextProvider");
  }

  return context;
}
