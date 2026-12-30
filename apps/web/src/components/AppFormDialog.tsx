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
import type { DefaultValues, UseFormReturn } from "react-hook-form";
import { useEffect, useId, useState } from "react";
import type z from "zod";
import type { FormSchema } from "@/lib/form";

interface AppFormDialogProps<TSchema extends FormSchema> {
  children: React.ReactNode;
  controls: AppFormDialogControls<TSchema>;
  form: UseFormReturn<z.input<TSchema>, unknown, z.output<TSchema>>;
  title: string;
}

export function AppFormDialog<TSchema extends FormSchema>({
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
}: AppFormDialogProps<TSchema>) {
  const createEntity = createMutation?.();
  const updateEntity = updateMutation?.();
  const deleteEntity = deleteMutation?.();

  const {
    reset,
    handleSubmit,
    formState: { defaultValues },
  } = form;
  const [scrolled, setScrolled] = useState(false);
  const id = useId();

  useEffect(() => {
    if (open)
      reset({ ...defaultValues, ...currentFormValues } as DefaultValues<z.input<TSchema>>, {
        keepDefaultValues: true,
      });
  }, [currentFormValues, defaultValues, reset, open]);

  const handleClose = () => {
    setScrolled(false);
    close();
  };

  const onSubmit = (json: z.output<TSchema>) => {
    if (mode === "add") createEntity?.mutate(json, { onSuccess: handleClose });
    else if (currentId) updateEntity?.mutate({ id: currentId, json }, { onSuccess: handleClose });
  };

  const onDelete = () => {
    if (!currentId) return;
    deleteEntity?.mutate(currentId, { onSuccess: handleClose });
  };

  return (
    <Dialog open={open} onClose={handleClose} disableRestoreFocus fullWidth maxWidth="sm">
      <DialogTitle
        sx={{
          borderBottom: "1px solid",
          borderColor: scrolled ? "divider" : "transparent",
          transition: (theme) => theme.transitions.create("border-color"),
        }}
      >
        {mode === "edit" ? "Edit" : "Add"} {title}
      </DialogTitle>
      <DialogContent
        sx={{ pb: 0 }}
        onScroll={(event) => {
          setScrolled(event.currentTarget.scrollTop > 0);
        }}
      >
        <Box
          component="form"
          onSubmit={(event) => void handleSubmit(onSubmit)(event)}
          id={id}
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
        <Button onClick={handleClose}>Cancel</Button>
        <Button variant="contained" type="submit" form={id}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
