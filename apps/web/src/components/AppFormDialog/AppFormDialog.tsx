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
import type { AppFormDialogControls } from "./useAppFormDialogControls";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import { useEffect } from "react";

interface EditFormDialogProps<TInput extends FieldValues, TContext, TOutput extends FieldValues> {
  children: React.ReactNode;
  controls: AppFormDialogControls<TOutput>;
  form: UseFormReturn<TInput, TContext, TOutput>;
}

export function EditFormDialog<
  TInput extends FieldValues,
  TContext,
  TOutput extends FieldValues = TInput,
>({
  children,
  controls: {
    close,
    currentId,
    currentFormValues,
    status,
    createMutation,
    updateMutation,
    deleteMutation,
  },
  form,
}: EditFormDialogProps<TInput, TContext, TOutput>) {
  const createEntity = createMutation?.();
  const updateEntity = updateMutation?.();
  const deleteEntity = deleteMutation?.();

  const { reset, handleSubmit } = form;

  useEffect(() => {
    if (status !== "closed" && currentFormValues)
      reset(currentFormValues, { keepDefaultValues: true });
  }, [currentFormValues, reset, status]);

  const onSubmit = (json: TOutput) => {
    if (status === "adding") createEntity?.mutate({ json }, { onSuccess: close });
    else if (status === "editing" && currentId)
      updateEntity?.mutate({ id: currentId, json }, { onSuccess: close });
  };

  const onDelete = () => {
    if (!currentId) return;
    deleteEntity?.mutate(currentId, { onSuccess: close });
  };

  return (
    <Dialog open={status !== "closed"} onClose={close} fullWidth maxWidth="sm">
      <DialogTitle>Edit</DialogTitle>
      <DialogContent>
        <Box
          component="form"
          onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
          }}
          id="app-form"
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
        <Button onClick={close}>{updateEntity ? "Cancel" : "Close"}</Button>
        {updateEntity && (
          <Button variant="contained" type="submit" form="app-form">
            Save
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
