import {
  useCreateFileFormat,
  useDeleteFileFormat,
  useQueryFileFormats,
  useUpdateFileFormat,
  type FileFormat,
} from "@/lib/api/fileFormat";
import { DataGrid, type GridColDef, type GridRowParams } from "@mui/x-data-grid";
import SourcesToolbar from "./SourcesToolbar";
import { writeFileFormatSchema, type WriteFileFormatRequest } from "@finapp/schema";
import {
  useAppFormDialogControls,
  type AppFormDialogControls,
} from "@/components/AppFormDialog/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { AppFormDialog } from "@/components/AppFormDialog/AppFormDialog";
import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { useId } from "react";
import { Controller, type Control } from "react-hook-form";

const fileFormatColumns: GridColDef<FileFormat>[] = [
  {
    field: "name",
    headerName: "Name",
    flex: 1,
  },
];

const defaultValues: Partial<WriteFileFormatRequest> = {
  positiveIsSpending: true,
};

function AmountSignSelect({
  control,
}: {
  control: Control<WriteFileFormatRequest, unknown, WriteFileFormatRequest>;
}) {
  const id = useId();

  return (
    <Controller
      name="positiveIsSpending"
      control={control}
      render={({ field, fieldState }) => (
        <FormControl fullWidth error={!!fieldState.error}>
          <InputLabel id={id}>Positive Is Spending</InputLabel>

          <Select
            {...field}
            labelId={id}
            label="Positive Is Spending"
            value={String(field.value)}
            onChange={(event) => {
              field.onChange(event.target.value === "true");
            }}
          >
            <MenuItem value="true">Yes</MenuItem>
            <MenuItem value="false">No</MenuItem>
          </Select>

          <FormHelperText>{fieldState.error?.message ?? " "}</FormHelperText>
        </FormControl>
      )}
    />
  );
}

function FileFormatForm({ controls }: { controls: AppFormDialogControls<WriteFileFormatRequest> }) {
  const form = useAppForm({
    schema: writeFileFormatSchema,
  });
  const { register, control } = form;

  return (
    <AppFormDialog form={form} controls={controls}>
      <TextField {...register("name")} fullWidth />
      <TextField {...register("skipRows", { valueAsNumber: true })} type="number" fullWidth />
      <TextField {...register("rowPattern")} fullWidth />
      <TextField {...register("amountIndex", { valueAsNumber: true })} fullWidth />
      <AmountSignSelect control={control} />
      <TextField {...register("summaryIndex", { valueAsNumber: true })} fullWidth />
      <TextField {...register("dateIndex", { valueAsNumber: true })} fullWidth />
      <TextField {...register("dateFormat")} fullWidth />
    </AppFormDialog>
  );
}

export default function FileFormatsGrid() {
  const { data, isPending } = useQueryFileFormats();
  const { openAdd, openEdit, controls } = useAppFormDialogControls<WriteFileFormatRequest>({
    createMutation: useCreateFileFormat,
    updateMutation: useUpdateFileFormat,
    deleteMutation: useDeleteFileFormat,
  });

  return (
    <>
      <DataGrid
        loading={isPending}
        rows={data ?? []}
        columns={fileFormatColumns}
        onRowDoubleClick={({ row }: GridRowParams<FileFormat>) => {
          openEdit(row);
        }}
        showToolbar
        disableColumnSorting
        disableColumnMenu
        columnHeaderHeight={0}
        slots={{
          columnHeaders: () => <></>,
          toolbar: () => (
            <SourcesToolbar
              title="File Formats"
              onAdd={() => {
                openAdd(defaultValues);
              }}
            />
          ),
        }}
        sortModel={[{ field: "name", sort: "asc" }]}
      />
      <FileFormatForm controls={controls} />
    </>
  );
}
