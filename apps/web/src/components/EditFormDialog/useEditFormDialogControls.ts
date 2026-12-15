import { useState } from "react";
export interface EditFormDialogControls<T> {
  closeEdit: () => void;
  currentEditId: number;
  currentFormValues: T;
  isOpen: boolean;
}

export function useEditFormDialogControls<T>(): {
  startEdit: (id: number, startingValues: T) => void;
  controls: EditFormDialogControls<T>;
} {
  const [currentEditId, setCurrentEditId] = useState<number>();
  const [currentFormValues, setCurrentFormValues] = useState<T>();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return {
    startEdit: (id, values) => {
      setCurrentEditId(id);
      setCurrentFormValues(values);
      setIsOpen(true);
    },
    controls: {
      closeEdit: () => {
        setIsOpen(false);
      },
      currentEditId: currentEditId as unknown as number,
      currentFormValues: currentFormValues as unknown as T,
      isOpen,
    },
  };
}
