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
import type { DefaultValues, FieldValues, UseFormReturn } from "react-hook-form";
import { useEffect } from "react";

interface AppFormDialogProps<
  TFieldValues extends FieldValues,
  TTransformedValues extends FieldValues,
> {
  children: React.ReactNode;
  controls: AppFormDialogControls<TFieldValues, TTransformedValues>;
  form: UseFormReturn<TFieldValues, unknown, TTransformedValues>;
}

export function AppFormDialog<
  TFieldValues extends FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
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
}: AppFormDialogProps<TFieldValues, TTransformedValues>) {
  const createEntity = createMutation?.();
  const updateEntity = updateMutation?.();
  const deleteEntity = deleteMutation?.();

  const { reset, handleSubmit } = form;

  useEffect(() => {
    if (status !== "closed")
      reset(currentFormValues as DefaultValues<TFieldValues>, { keepDefaultValues: true });
  }, [currentFormValues, reset, status]);

  const onSubmit = (json: TTransformedValues) => {
    if (status === "adding") createEntity?.mutate(json, { onSuccess: close });
    else if (status === "editing" && currentId)
      updateEntity?.mutate({ id: currentId, json }, { onSuccess: close });
  };

  const onDelete = () => {
    if (!currentId) return;
    deleteEntity?.mutate(currentId, { onSuccess: close });
  };

  return (
    <Dialog open={status !== "closed"} onClose={close} fullWidth maxWidth="sm">
      <DialogTitle>{status === "adding" ? "Add" : "Edit"}</DialogTitle>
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
        {deleteEntity && status === "editing" && (
          <ConfirmationButton onClick={onDelete}>Delete</ConfirmationButton>
        )}
        <Box sx={{ flexGrow: 1 }} />
        <Button onClick={close}>Cancel</Button>
        <Button variant="contained" type="submit" form="app-form">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
