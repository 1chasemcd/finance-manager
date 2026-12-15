import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
} from "@mui/material";
import { ConfirmationButton } from "../ConfirmationButton";
import type { EditFormDialogControls } from "./useEditFormDialogControls";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import type { UseMutationResult } from "@tanstack/react-query";
import { useEffect } from "react";

interface EditFormDialogProps<TInput extends FieldValues, TContext, TOutput extends FieldValues> {
  children: React.ReactNode;
  controls: EditFormDialogControls<TInput>;
  form: UseFormReturn<TInput, TContext, TOutput>;
  useUpdateEntity?: () => UseMutationResult<
    unknown,
    Error,
    {
      id: number;
      json: TOutput;
    }
  >;
  useDeleteEntity?: () => UseMutationResult<void, Error, number>;
}

export function EditFormDialog<
  TInput extends FieldValues,
  TContext,
  TOutput extends FieldValues = TInput,
>({
  children,
  controls: { closeEdit, currentEditId, currentFormValues, isOpen },
  form,
  useUpdateEntity,
  useDeleteEntity,
}: EditFormDialogProps<TInput, TContext, TOutput>) {
  const updateEntity = useUpdateEntity?.();
  const deleteEntity = useDeleteEntity?.();

  const { reset, handleSubmit } = form;

  useEffect(() => {
    if (isOpen) reset(currentFormValues, { keepDefaultValues: true });
  }, [currentFormValues, reset, isOpen]);

  const onSubmit = (json: TOutput) => {
    if (!updateEntity) return;
    updateEntity.mutate({ id: currentEditId, json }, { onSuccess: closeEdit });
  };

  const onDelete = () => {
    if (!deleteEntity) return;
    deleteEntity.mutate(currentEditId, { onSuccess: closeEdit });
  };

  return (
    <Dialog open={isOpen} onClose={closeEdit} fullWidth maxWidth="sm">
      <DialogTitle>Edit</DialogTitle>
      <DialogContent>
        <Box
          component="form"
          onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
          }}
          id="edit-form"
          sx={{ mt: 1 }}
          noValidate
        >
          {children}
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions>
        {deleteEntity && <ConfirmationButton onClick={onDelete}>Delete</ConfirmationButton>}
        <Box sx={{ flexGrow: 1 }} />
        <Button onClick={closeEdit}>{updateEntity ? "Cancel" : "Close"}</Button>
        {updateEntity && (
          <Button variant="contained" type="submit" form="edit-form">
            Save
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
