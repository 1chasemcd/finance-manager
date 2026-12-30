import { TextField } from "@mui/material";
import { categoryTypeOptions, writeCategorySchema } from "@/lib/schema/category";
import ControlledSelect from "@/components/formfields/ControlledSelect";
import type { FormDialogContext } from "@/lib/form";
import { FormDialog } from "@/components/FormDialog";

export function CategoryForm({
  context,
}: {
  context: FormDialogContext<typeof writeCategorySchema, { isEdit?: boolean }>;
}) {
  const { register } = context.form;
  const { isEdit } = context.state.meta;

  return (
    <FormDialog context={context}>
      <TextField {...register("name")} fullWidth />
      <ControlledSelect
        {...register("type")}
        disabled={isEdit}
        options={categoryTypeOptions}
        fullWidth
      />
    </FormDialog>
  );
}
