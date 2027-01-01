/* eslint-disable @typescript-eslint/no-empty-object-type */
import { useState, type ComponentType, type ElementType, type ReactNode } from "react";
import { Dialog, DialogActions, DialogContent, DialogTitle, Divider } from "@mui/material";
import { ManagedDialogContextProvider } from "./ManagedDialogContext";

type ManagedDialogReturn<Context, ComponentProps> = [
  ElementType<ComponentProps>,
  DialogOpener<Context>,
];

type DialogOpener<Context> = Context extends undefined ? () => void : (context: Context) => void;
type DialogCloser = () => void;

export function managedDialog<Context = undefined, ComponentProps = {}>(
  Component: ComponentType<ComponentProps & { context?: Context | undefined; close: DialogCloser }>,
): ManagedDialogReturn<Context, ComponentProps> {
  let formOpener: (context: Context) => void;
  return [
    (props: ComponentProps) => {
      const [context, setContext] = useState<Context>();
      const [isOpen, setIsOpen] = useState(false);
      const [title, setTitle] = useState<string>();
      const [actions, setActions] = useState<ReactNode>();
      const [scrolled, setScrolled] = useState(false);

      const close = () => {
        setContext(undefined);
        setIsOpen(false);
        setScrolled(false);
      };

      formOpener = (context) => {
        setContext(context);
        setIsOpen(true);
      };

      return (
        <Dialog open={isOpen} onClose={close} disableRestoreFocus fullWidth maxWidth="sm">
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
            <ManagedDialogContextProvider value={{ setTitle, setActions }}>
              <Component {...props} context={context} close={close} />
            </ManagedDialogContextProvider>
          </DialogContent>
          <Divider />
          {actions && <DialogActions>{actions}</DialogActions>}
        </Dialog>
      );
    },
    ((context) => formOpener(context)) as DialogOpener<Context>,
  ];
}
