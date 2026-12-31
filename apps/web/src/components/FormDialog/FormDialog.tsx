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
import { useEffect, useId, useRef, useState } from "react";
import type z from "zod";
import { retrieveActions, retrieveBody, type FormDialogContext } from "@/lib/formDialog";
import type { FormSchema } from "@/lib/form";

interface FormDialogProps<TSchema extends FormSchema> {
  title?: string;
  children: React.ReactNode;
  context: FormDialogContext<TSchema>;
}

export function FormDialog<TSchema extends FormSchema>({
  title,
  children,
  context: { isOpen, setIsOpen, config, form },
}: FormDialogProps<TSchema>) {
  const [scrolled, setScrolled] = useState(false);
  const id = useId();

  const formRef = useRef(form);
  useEffect(() => {
    formRef.current = form;
  }, [form]);

  useEffect(() => {
    if (!isOpen) return;
    const {
      reset,
      formState: { defaultValues },
    } = formRef.current;
    reset({ ...defaultValues, ...config.values } as DefaultValues<z.input<TSchema>>, {
      keepDefaultValues: true,
    });
  }, [config.values, isOpen]);

  const handleClose = () => {
    setScrolled(false);
    setIsOpen(false);
  };
  const handleSubmit = form.handleSubmit((data) => config.onSave?.(data).then(handleClose));
  const body = retrieveBody(children);
  const actions = retrieveActions(children);

  return (
    <Dialog open={isOpen} onClose={handleClose} disableRestoreFocus fullWidth maxWidth="sm">
      {title && (
        <DialogTitle
          sx={{
            borderBottom: "1px solid",
            borderColor: scrolled ? "divider" : "transparent",
            transition: (theme) => theme.transitions.create("border-color"),
          }}
        >
          {title}
        </DialogTitle>
      )}
      <DialogContent
        sx={{ pb: 0 }}
        onScroll={(event) => {
          const newScrolled = event.currentTarget.scrollTop > 0;
          if (scrolled !== newScrolled) setScrolled(newScrolled);
        }}
      >
        <Box
          component="form"
          onSubmit={(e) => void handleSubmit(e)}
          id={id}
          sx={{ mt: 1 }}
          noValidate
        >
          {body}
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions>
        {actions}
        <Box sx={{ flexGrow: 1 }} />
        <Button onClick={handleClose}>Cancel</Button>
        <Button variant="contained" type="submit" form={id}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
