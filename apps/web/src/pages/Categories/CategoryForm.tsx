import { AppFormDialog } from "@/components/AppFormDialog";
import type { AppFormDialogControls } from "@/lib/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { TextField } from "@mui/material";
import { writeCategorySchema } from "@/lib/schema/category";

export default function CategoryForm({
  controls,
}: {
  controls: AppFormDialogControls<typeof writeCategorySchema>;
}) {
  const form = useAppForm({
    schema: writeCategorySchema,
  });

  const { register } = form;

  return (
    <AppFormDialog title="Category" form={form} controls={controls}>
      <TextField {...register("name")} fullWidth />
    </AppFormDialog>
  );
}
