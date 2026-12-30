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
import type { FormDialogContext } from "@/lib/formDialog/useFormDialogContext";
import type { FormSchema } from "@/lib/form";

interface FormDialogProps<TSchema extends FormSchema> {
  children: React.ReactNode;
  context: FormDialogContext<TSchema>;
}

export function FormDialog<TSchema extends FormSchema>({
  children,
  context: { isOpen, setIsOpen, config, form },
}: FormDialogProps<TSchema>) {
  const [scrolled, setScrolled] = useState(false);
  const id = useId();

  useEffect(() => {
    if (isOpen)
      form.reset(
        { ...form.formState.defaultValues, ...config.values } as DefaultValues<z.input<TSchema>>,
        {
          keepDefaultValues: true,
        },
      );
  }, [config.values, form, isOpen]);

  const handleClose = () => {
    setScrolled(false);
    setIsOpen(false);
  };
  const handleSubmit = form.handleSubmit((data) => config.onSave?.(data).then(handleClose));

  return (
    <Dialog open={isOpen} onClose={handleClose} disableRestoreFocus fullWidth maxWidth="sm">
      <DialogTitle
        sx={{
          borderBottom: "1px solid",
          borderColor: scrolled ? "divider" : "transparent",
          transition: (theme) => theme.transitions.create("border-color"),
        }}
      >
        {config.title}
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
        {config.actions}
        <Box sx={{ flexGrow: 1 }} />
        <Button onClick={handleClose}>Cancel</Button>
        <Button variant="contained" type="submit" form={id}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
