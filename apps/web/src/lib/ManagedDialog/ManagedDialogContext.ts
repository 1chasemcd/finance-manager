import { createContext, useContext, type ReactNode } from "react";

interface ManagedDialogContextValue {
  setTitle: (title: string) => void;
  setActions: (actions: ReactNode) => void;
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
