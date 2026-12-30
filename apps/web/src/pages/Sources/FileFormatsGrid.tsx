import {
  useCreateFileFormat,
  useDeleteFileFormat,
  useQueryFileFormats,
  useUpdateFileFormat,
  type FileFormat,
} from "@/lib/api/fileFormat";
import {
  type GridColDef,
  type GridRowParams,
  type GridRowSelectionModel,
  type GridSortModel,
} from "@mui/x-data-grid";
import AddSearchToolbar from "../../components/AddSearchToolbar";
import { useAppFormDialogControls } from "@/lib/useAppFormDialogControls";
import FileFormatForm from "./FileFormatForm";
import { HighlightableDataGrid, highlightClass } from "./HighlightableDataGrid";
import { useQuerySources } from "@/lib/api/source";
import { useMemo } from "react";
import { writeFileFormatSchema } from "@/lib/schema/source";
import { column } from "@/lib/ui/columns";

const fileFormatColumns: GridColDef<FileFormat>[] = [column("name")];

const fileFormatSortModel: GridSortModel = [{ field: "name", sort: "asc" }];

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
  const { openAdd, openEdit, controls } = useAppFormDialogControls<typeof writeFileFormatSchema>({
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
        onRowDoubleClick={({ row }: GridRowParams<FileFormat>) =>
          openEdit({ ...row, positiveIsSpending: row.positiveIsSpending ? "true" : "false" })
        }
        showToolbar
        disableColumnSorting
        disableColumnMenu
        columnHeaderHeight={0}
        slots={{
          columnHeaders: () => <></>,
          toolbar: () => (
            <AddSearchToolbar
              title="File Formats"
              onAdd={() => {
                openAdd();
              }}
            />
          ),
        }}
        sortModel={fileFormatSortModel}
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={handleRowSelectionChange}
      />
      <FileFormatForm controls={controls} />
    </>
  );
}
