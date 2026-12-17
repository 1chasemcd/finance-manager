import { AppFormDialog } from "@/components/AppFormDialog";
import type { AppFormDialogControls } from "@/lib/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { writeCategorySchema, type WriteCategoryRequest } from "@finapp/schema";
import { TextField } from "@mui/material";

export default function CategoryForm({
  controls,
}: {
  controls: AppFormDialogControls<WriteCategoryRequest>;
}) {
  const form = useAppForm({
    schema: writeCategorySchema,
  });

  const { register } = form;

  return (
    <AppFormDialog title="File Format" form={form} controls={controls}>
      <TextField {...register("name")} fullWidth />
    </AppFormDialog>
  );
}
