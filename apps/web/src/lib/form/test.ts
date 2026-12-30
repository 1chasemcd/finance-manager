import type { FormSchema } from ".";
import { writeCategorySchema } from "../schema/category";
import { useFormDialogContext, type FormDialogBehavior } from "./useFormDialogContext";

export function editBehavior<Schema extends FormSchema>(): FormDialogBehavior<
  Schema,
  { isEdit: true },
  { openEdit: () => void }
> {
  return (open) => ({
    openEdit: () => open({ title: "Edit", meta: { isEdit: true } }),
  });
}

export function addBehavior<Schema extends FormSchema>(): FormDialogBehavior<
  Schema,
  { isAdd: true },
  { openAdd: () => void }
> {
  return (open) => ({
    openAdd: () => open({ title: "Add", meta: { isAdd: true } }),
  });
}

const x = (data: { isEdit?: true }) => {
  return;
};

// eslint-disable-next-line react-hooks/rules-of-hooks
const stuff = useFormDialogContext(writeCategorySchema)
  .withBehavior(editBehavior())
  .withBehavior(addBehavior());

x(stuff.meta);
