import { AppFormDialog } from "@/components/AppFormDialog";
import type { AppFormDialogControls } from "@/lib/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { TextField } from "@mui/material";
import {
  categoryTypeOptions,
  createCategorySchema,
  updateCategorySchema,
} from "@/lib/schema/category";
import ControlledSelect from "@/components/formfields/ControlledSelect";

export function CategoryAddForm({
  controls,
}: {
  controls: AppFormDialogControls<typeof createCategorySchema>;
}) {
  const form = useAppForm({ schema: createCategorySchema });
  const { register } = form;

  return (
    <AppFormDialog title="Category" controls={controls} form={form}>
      <TextField {...register("name")} fullWidth />
      <ControlledSelect {...register("type")} options={categoryTypeOptions} fullWidth />
    </AppFormDialog>
  );
}

export function CategoryEditForm({
  controls,
}: {
  controls: AppFormDialogControls<typeof updateCategorySchema>;
}) {
  const form = useAppForm({ schema: updateCategorySchema });
  const { register } = form;

  return (
    <AppFormDialog title="Category" controls={controls} form={form}>
      <TextField {...register("name")} fullWidth />
      <ControlledSelect {...register("type")} options={categoryTypeOptions} disabled fullWidth />
    </AppFormDialog>
  );
}
