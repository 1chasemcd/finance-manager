import AppAutocomplete from "@/components/AppAutocomplete";
import { AppFormDialog } from "@/components/AppFormDialog";
import type { AppFormDialogControls } from "@/lib/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { fileFormatAutocomplete, userAutocomplete } from "@/lib/autocompletePoviders";
import { writeSourceSchema, type WriteSourceRequest } from "@finapp/schema";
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
import z from "zod";

const writeSourceFormSchema = writeSourceSchema
  .extend({ sourceType: z.enum(["manual", "import"]) })
  .superRefine((data, ctx) => {
    if (data.sourceType === "import" && data.fileFormatId == null)
      ctx.addIssue({ code: "custom", message: "Field is required", path: ["fileFormatId"] });
  })
  .transform(({ sourceType, ...rest }) => rest);

export type WriteSourceFormData = z.input<typeof writeSourceFormSchema>;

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
  control: Control<WriteSourceFormData, unknown, WriteSourceRequest>;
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
  gap: 16,
  width: "100%",

  [theme.breakpoints.down("sm")]: {
    flexDirection: "column",
    gap: 0,
  },
}));

export default function SourceForm({
  controls,
}: {
  controls: AppFormDialogControls<WriteSourceRequest, WriteSourceFormData>;
}) {
  const form = useAppForm({
    schema: writeSourceFormSchema,
    defaultValues: { sourceType: "import" },
  });
  const { register, registerAC, setValue, control } = form;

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

      <AppAutocomplete
        {...registerAC("ownerId")}
        provider={userAutocomplete}
        disabled={isArchived}
      />
      <AppAutocomplete
        {...registerAC("fileFormatId")}
        provider={fileFormatAutocomplete}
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
