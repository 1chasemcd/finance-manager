import AppAutocomplete from "@/components/AppAutocomplete";
import { AppFormDialog } from "@/components/AppFormDialog/AppFormDialog";
import type { AppFormDialogControls } from "@/components/AppFormDialog/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { userAutocomplete } from "@/lib/autocompletePoviders";
import { updateSourceSchema, type UpdateSourceRequest } from "@finapp/schema";
import { Alert, Button, TextField } from "@mui/material";
import { useWatch } from "react-hook-form";

export default function SourceEditForm({
  controls,
}: {
  controls: AppFormDialogControls<UpdateSourceRequest>;
}) {
  const form = useAppForm({
    schema: updateSourceSchema,
  });
  const { register, registerAutocomplete, setValue, control } = form;
  const isArchived = useWatch({
    control,
    name: "archived",
  });
  return (
    <AppFormDialog title="Source" form={form} controls={controls}>
      <TextField {...register("name")} fullWidth disabled={isArchived} />
      <AppAutocomplete
        {...registerAutocomplete("ownerId")}
        provider={userAutocomplete}
        disabled={isArchived}
      />
      <Alert
        sx={{ mb: 3 }}
        severity="info"
        action={
          <Button
            size="small"
            color="inherit"
            onClick={() => {
              setValue("archived", !isArchived);
            }}
          >
            {isArchived ? "Reactivate" : "Archive"}
          </Button>
        }
      >
        Source is {isArchived ? "archived" : "active"}.
      </Alert>
    </AppFormDialog>
  );
}
