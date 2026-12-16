import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  styled,
} from "@mui/material";
import { ConfirmationButton } from "./ConfirmationButton";
import type { AppFormDialogControls } from "../lib/useAppFormDialogControls";
import type { DefaultValues, FieldValues, UseFormReturn } from "react-hook-form";
import { useEffect, useId, useState } from "react";

interface AppFormDialogProps<TOutput extends FieldValues, TInput extends FieldValues = TOutput> {
  children: React.ReactNode;
  controls: AppFormDialogControls<TOutput, TInput>;
  form: UseFormReturn<TInput, unknown, TOutput>;
  title: string;
}

const StyledDialogTitle = styled(DialogTitle)<{ showBorder: boolean }>(({ theme, showBorder }) => ({
  borderBottom: "1px solid",
  borderColor: showBorder ? theme.palette.divider : "transparent",
  transition: theme.transitions.create("border-color"),
}));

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
  const [scrolled, setScrolled] = useState(false);
  const id = useId();

  useEffect(() => {
    if (open) reset(currentFormValues as DefaultValues<TInput>, { keepDefaultValues: true });
  }, [currentFormValues, reset, open]);

  const handleClose = () => {
    setScrolled(false);
    close();
  };

  const onSubmit = (json: TOutput) => {
    if (mode === "add") createEntity?.mutate(json, { onSuccess: handleClose });
    else if (currentId) updateEntity?.mutate({ id: currentId, json }, { onSuccess: handleClose });
  };

  const onDelete = () => {
    if (!currentId) return;
    deleteEntity?.mutate(currentId, { onSuccess: handleClose });
  };

  return (
    <Dialog open={open} onClose={handleClose} disableRestoreFocus fullWidth maxWidth="sm">
      <StyledDialogTitle showBorder={scrolled}>
        {mode === "edit" ? "Edit" : "Add"} {title}
      </StyledDialogTitle>
      <DialogContent
        sx={{ pb: 0 }}
        onScroll={(event) => {
          setScrolled(event.currentTarget.scrollTop > 0);
        }}
      >
        <Box
          component="form"
          onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
          }}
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
