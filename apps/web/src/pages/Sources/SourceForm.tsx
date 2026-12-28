import ControlledAutocomplete from "@/components/ControlledAutocomplete";
import { AppFormDialog } from "@/components/AppFormDialog";
import type { AppFormDialogControls } from "@/lib/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { fileFormatDisplayProvider, userDisplayProvider } from "@/lib/entityDisplayProviders";
import {
  Alert,
  Box,
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  styled,
  TextField,
} from "@mui/material";
import { Controller, useWatch, type Control } from "react-hook-form";
import { useEffect, useId } from "react";
import { writeSourceSchema } from "@/lib/schema/source";
import type z from "zod";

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

function SourceTypeSelect({
  control,
  disabled,
}: {
  control: Control<z.input<typeof writeSourceSchema>, unknown, z.output<typeof writeSourceSchema>>;
  disabled?: boolean | undefined;
}) {
  const labelId = useId();
  const selectId = useId();

  return (
    <Controller
      name="sourceType"
      control={control}
      render={({ field: { onChange, value, ref, onBlur } }) => (
        <FormControl sx={{ flexGrow: 1 }} disabled={disabled} required>
          <InputLabel id={labelId} htmlFor={selectId}>
            Type
          </InputLabel>
          <Select
            labelId={labelId}
            inputProps={{ id: selectId }}
            value={value}
            label="Type"
            onChange={(e) => {
              onChange(e.target.value);
            }}
            onBlur={onBlur}
            ref={ref}
          >
            <MenuItem value={"manual"}>Manual</MenuItem>
            <MenuItem value={"import"}>Import</MenuItem>
          </Select>
          <FormHelperText> </FormHelperText>
        </FormControl>
      )}
    />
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
        <SourceTypeSelect control={control} disabled={isArchived} />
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
