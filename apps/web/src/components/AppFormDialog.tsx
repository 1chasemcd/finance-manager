import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
} from "@mui/material";
import { ConfirmationButton } from "./ConfirmationButton";
import type { AppFormDialogControls } from "../lib/useAppFormDialogControls";
import type { DefaultValues, FieldValues, UseFormReturn } from "react-hook-form";
import { useEffect } from "react";

interface AppFormDialogProps<TOutput extends FieldValues, TInput extends FieldValues = TOutput> {
  children: React.ReactNode;
  controls: AppFormDialogControls<TOutput, TInput>;
  form: UseFormReturn<TInput, unknown, TOutput>;
  title: string;
}

export function AppFormDialog<TOutput extends FieldValues, TInput extends FieldValues = TOutput>({
  children,
  controls: {
    close,
    open,
    mode,
    currentId,
    currentFormValues,
    createMutation,
    updateMutation,
    deleteMutation,
  },
  form,
  title,
}: AppFormDialogProps<TOutput, TInput>) {
  const createEntity = createMutation?.();
  const updateEntity = updateMutation?.();
  const deleteEntity = deleteMutation?.();

  const { reset, handleSubmit } = form;

  useEffect(() => {
    if (open) reset(currentFormValues as DefaultValues<TInput>, { keepDefaultValues: true });
  }, [currentFormValues, reset, open]);

  const onSubmit = (json: TOutput) => {
    if (mode === "add") createEntity?.mutate(json, { onSuccess: close });
    else if (currentId) updateEntity?.mutate({ id: currentId, json }, { onSuccess: close });
  };

  const onDelete = () => {
    if (!currentId) return;
    deleteEntity?.mutate(currentId, { onSuccess: close });
  };

  return (
    <Dialog open={open} onClose={close} disableRestoreFocus fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "edit" ? "Edit" : "Add"} {title}
      </DialogTitle>
      <DialogContent sx={{ pb: 0 }}>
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
        {deleteEntity && mode === "edit" && (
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
