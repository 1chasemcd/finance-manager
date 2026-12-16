import {
  useCreateFileFormat,
  useDeleteFileFormat,
  useQueryFileFormats,
  useUpdateFileFormat,
  type FileFormat,
} from "@/lib/api/fileFormat";
import { DataGrid, type GridColDef, type GridRowParams } from "@mui/x-data-grid";
import SourcesToolbar from "./SourcesToolbar";
import { type WriteFileFormatRequest } from "@finapp/schema";
import { useAppFormDialogControls } from "@/components/AppFormDialog/useAppFormDialogControls";
import FileFormatForm from "./FileFormatForm";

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
