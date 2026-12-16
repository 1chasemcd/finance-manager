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
  Box,
  FormControl,
  FormHelperText,
  MenuItem,
  Select,
  styled,
  TextField,
} from "@mui/material";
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
  skipRows: 0,
};

function AmountSignSelect({
  control,
}: {
  control: Control<WriteFileFormatRequest, unknown, WriteFileFormatRequest>;
}) {
  return (
    <Controller
      name="positiveIsSpending"
      control={control}
      render={({ field, fieldState }) => (
        <FormControl error={!!fieldState.error} fullWidth>
          <Select
            {...field}
            value={String(field.value)}
            onChange={(event) => {
              field.onChange(event.target.value === "true");
            }}
            inputProps={{ "aria-label": "Positive value mapping" }}
          >
            <MenuItem value="true">Positive amounts are expenses</MenuItem>
            <MenuItem value="false">Negative amounts are expenses</MenuItem>
          </Select>

          <FormHelperText>{fieldState.error?.message ?? " "}</FormHelperText>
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

const IndexField = styled(TextField)({ flexShrink: 0 });

const FormDivider = styled(Box)(({ theme }) => ({
  width: "100%",
  borderTop: 1,
  borderTopStyle: "solid",
  borderColor: theme.palette.divider,
  height: 24,
}));

const numberOption = {
  setValueAs: (value: string) => (value === "" ? undefined : Number(value)),
};

function FileFormatForm({ controls }: { controls: AppFormDialogControls<WriteFileFormatRequest> }) {
  const form = useAppForm({
    schema: writeFileFormatSchema,
  });
  const { register, control } = form;

  return (
    <AppFormDialog title="File Format" form={form} controls={controls}>
      <TextField {...register("name")} fullWidth />
      <FormDivider />
      <TextField {...register("rowPattern")} fullWidth />
      <TextField {...register("skipRows", numberOption)} type="number" />
      <FormDivider />
      <HorizontalFieldBox>
        <IndexField {...register("amountIndex", numberOption)} type="number" />
        <AmountSignSelect control={control} />
      </HorizontalFieldBox>
      <HorizontalFieldBox>
        <IndexField {...register("dateIndex", numberOption)} type="number" />
        <TextField {...register("dateFormat")} fullWidth />
      </HorizontalFieldBox>
      <IndexField {...register("summaryIndex", numberOption)} type="number" />
    </AppFormDialog>
  );
}

export default function FileFormatsGrid() {
  const { data, isPending } = useQueryFileFormats();
  const { openAdd, openEdit, controls } = useAppFormDialogControls({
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
