import { TextField } from "@mui/material";
import { categoryTypeOptions, writeCategorySchema } from "@/lib/schema/category";
import ControlledSelect from "@/components/formfields/ControlledSelect";
import type { FormDialogContext, MetaOption } from "@/lib/formDialog";
import { FormDialog } from "@/components/FormDialog/FormDialog";
import formDialogTitle from "@/lib/formDialog/formDialogTitle";
import { FormDialogDeleteAction } from "@/components/FormDialog/FormDialogDeleteAction";

export function CategoryForm({
  context,
  meta,
}: {
  context: FormDialogContext<typeof writeCategorySchema>;
  meta: MetaOption<{ isEdit?: true }>;
}) {
  const { register } = context.form;

  return (
    <FormDialog title={formDialogTitle("Category", meta)} context={context}>
      <TextField {...register("name")} fullWidth />
      <ControlledSelect
        {...register("type")}
        disabled={meta.isEdit === true}
        options={categoryTypeOptions}
        fullWidth
      />
      <FormDialogDeleteAction />
    </FormDialog>
  );
}
