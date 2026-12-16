import {
  useCreateFileFormat,
  useDeleteFileFormat,
  useQueryFileFormats,
  useUpdateFileFormat,
  type FileFormat,
} from "@/lib/api/fileFormat";
import { type GridColDef, type GridRowParams, type GridRowSelectionModel } from "@mui/x-data-grid";
import SourcesToolbar from "./SourcesToolbar";
import { useAppFormDialogControls } from "@/lib/useAppFormDialogControls";
import FileFormatForm from "./FileFormatForm";
import { HighlightableDataGrid, highlightClass } from "./HighlightableDataGrid";
import { useQuerySources } from "@/lib/api/source";
import { useMemo } from "react";

const fileFormatColumns: GridColDef<FileFormat>[] = [
  {
    field: "name",
    headerName: "Name",
    flex: 1,
  },
];

interface FileFormatGridProps {
  rowSelectionModel: GridRowSelectionModel;
  handleRowSelectionChange: (rowSelectionModel: GridRowSelectionModel) => void;
  selectedSourceId: number | undefined;
}

export default function FileFormatsGrid({
  rowSelectionModel,
  handleRowSelectionChange,
  selectedSourceId,
}: FileFormatGridProps) {
  const { data, isPending } = useQueryFileFormats();
  const { data: sources } = useQuerySources();
  const { openAdd, openEdit, controls } = useAppFormDialogControls({
    createMutation: useCreateFileFormat,
    updateMutation: useUpdateFileFormat,
    deleteMutation: useDeleteFileFormat,
  });

  const mappedFileFormatId = useMemo(
    () => sources?.find((x) => x.id === selectedSourceId)?.fileFormatId,
    [sources, selectedSourceId],
  );

  return (
    <>
      <HighlightableDataGrid
        getRowClassName={(params) => (params.row.id === mappedFileFormatId ? highlightClass : "")}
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
                openAdd();
              }}
            />
          ),
        }}
        sortModel={[{ field: "name", sort: "asc" }]}
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={handleRowSelectionChange}
      />
      <FileFormatForm controls={controls} />
    </>
  );
}
