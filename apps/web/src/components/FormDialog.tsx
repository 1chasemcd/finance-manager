import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
} from "@mui/material";
import type { DefaultValues } from "react-hook-form";
import { useEffect, useId, useState } from "react";
import type z from "zod";
import type { FormDialogContext } from "@/lib/form/useFormDialogContext";
import type { FormSchema } from "@/lib/form";

interface FormDialogProps<TSchema extends FormSchema> {
  children: React.ReactNode;
  context: FormDialogContext<TSchema>;
}

export function FormDialog<TSchema extends FormSchema>({
  children,
  context: { isOpen, close, state, form },
}: FormDialogProps<TSchema>) {
  const [scrolled, setScrolled] = useState(false);
  const id = useId();

  useEffect(() => {
    if (isOpen)
      form.reset(
        { ...form.formState.defaultValues, ...state.values } as DefaultValues<z.input<TSchema>>,
        {
          keepDefaultValues: true,
        },
      );
  }, [state.values, form, isOpen]);

  const handleClose = () => {
    setScrolled(false);
    close();
  };
  const handleSubmit = form.handleSubmit((data) => state.onSave?.(data).then(handleClose));

  return (
    <Dialog open={isOpen} onClose={handleClose} disableRestoreFocus fullWidth maxWidth="sm">
      <DialogTitle
        sx={{
          borderBottom: "1px solid",
          borderColor: scrolled ? "divider" : "transparent",
          transition: (theme) => theme.transitions.create("border-color"),
        }}
      >
        {state.title}
      </DialogTitle>
      <DialogContent
        sx={{ pb: 0 }}
        onScroll={(event) => {
          setScrolled(event.currentTarget.scrollTop > 0);
        }}
      >
        <Box
          component="form"
          onSubmit={(e) => void handleSubmit(e)}
          id={id}
          sx={{ mt: 1 }}
          noValidate
        >
          {children}
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions>
        {state.actions?.({ handleClose })}
        <Box sx={{ flexGrow: 1 }} />
        <Button onClick={handleClose}>Cancel</Button>
        <Button variant="contained" type="submit" form={id}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
