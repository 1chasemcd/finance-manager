import AppAutocomplete from "@/components/AppAutocomplete";
import { AppFormDialog } from "@/components/AppFormDialog/AppFormDialog";
import type { AppFormDialogControls } from "@/components/AppFormDialog/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { userAutocomplete } from "@/lib/autocompletePoviders";
import { type CreateSourceRequest, createSourceSchema } from "@finapp/schema";
import { TextField } from "@mui/material";

export default function SourceAdd({
  controls,
}: {
  controls: AppFormDialogControls<CreateSourceRequest>;
}) {
  const form = useAppForm({
    schema: createSourceSchema,
  });
  const { register, registerAutocomplete } = form;
  return (
    <AppFormDialog title="Source" form={form} controls={controls}>
      <TextField {...register("name")} fullWidth />
      <AppAutocomplete {...registerAutocomplete("ownerId")} provider={userAutocomplete} />
    </AppFormDialog>
  );
}
