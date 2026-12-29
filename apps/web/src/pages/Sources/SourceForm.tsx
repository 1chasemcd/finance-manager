import ControlledAutocomplete from "@/components/ControlledAutocomplete";
import { AppFormDialog } from "@/components/AppFormDialog";
import type { AppFormDialogControls } from "@/lib/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { fileFormatDisplayProvider, userDisplayProvider } from "@/lib/entityDisplayProviders";
import { Alert, Box, Button, styled, TextField } from "@mui/material";
import { useEffect } from "react";
import { writeSourceSchema } from "@/lib/schema/source";
import ControlledSelect from "@/components/formfields/ControlledSelect";
import { useWatch } from "react-hook-form";

const sourceTypeOptions = {
  manual: "Manual",
  import: "Import",
};

function ArchivedAlert({
  isArchived,
  toggleArchived,
}: {
  isArchived: boolean;
  toggleArchived: () => void;
}) {
  return (
    <Alert
      sx={{ mb: 3 }}
      severity="info"
      action={
        <Button size="small" color="inherit" onClick={toggleArchived}>
          {isArchived ? "Reactivate" : "Archive"}
        </Button>
      }
    >
      Source is {isArchived ? "archived" : "active"}.
    </Alert>
  );
}

const HorizontalFieldBox = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "row",
  gap: theme.spacing(2),
  width: "100%",
  [theme.breakpoints.down("sm")]: {
    flexDirection: "column",
    gap: 0,
  },
}));

export default function SourceForm({
  controls,
}: {
  controls: AppFormDialogControls<typeof writeSourceSchema>;
}) {
  const form = useAppForm({
    schema: writeSourceSchema,
    defaultValues: { sourceType: "import" },
  });
  const { register, setValue, control } = form;

  const isArchived = useWatch({
    control,
    name: "archived",
  });

  const sourceType = useWatch({
    control,
    name: "sourceType",
  });

  useEffect(() => {
    if (sourceType === "manual") {
      setValue("fileFormatId", null);
    }
  }, [sourceType, setValue]);

  return (
    <AppFormDialog title="Source" form={form} controls={controls}>
      <HorizontalFieldBox>
        <TextField {...register("name")} disabled={isArchived} />
        <ControlledSelect
          {...register("sourceType")}
          options={sourceTypeOptions}
          disabled={isArchived}
          sx={{ flexGrow: 1 }}
        />
      </HorizontalFieldBox>

      <ControlledAutocomplete
        {...register("ownerId")}
        provider={userDisplayProvider}
        disabled={isArchived}
      />
      <ControlledAutocomplete
        {...register("fileFormatId")}
        provider={fileFormatDisplayProvider}
        disabled={sourceType !== "import" || isArchived}
        required={sourceType === "import"}
      />

      {controls.mode === "edit" && (
        <ArchivedAlert
          isArchived={isArchived ?? false}
          toggleArchived={() => {
            setValue("archived", !isArchived);
          }}
        />
      )}
    </AppFormDialog>
  );
}
