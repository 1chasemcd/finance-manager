import { TextField } from "@mui/material";
import { categoryTypeOptions, writeCategorySchema } from "@/lib/schema/category";
import ControlledSelect from "@/components/formfields/ControlledSelect";
import type { FormDialogContext } from "@/lib/formDialog";
import { FormDialog } from "@/components/FormDialog/FormDialog";

export function CategoryForm({
  context,
  meta,
}: {
  context: FormDialogContext<typeof writeCategorySchema>;
  meta: { isEdit?: true };
}) {
  const { register } = context.form;

  return (
    <FormDialog context={context}>
      <TextField {...register("name")} fullWidth />
      <ControlledSelect
        {...register("type")}
        disabled={meta.isEdit}
        options={categoryTypeOptions}
        fullWidth
      />
    </FormDialog>
  );
}
