import {
  useCreateSource,
  useDeleteSource,
  useQuerySources,
  useUpdateSource,
  type Source,
} from "@/lib/api/source";
import {
  type GridColDef,
  type GridRowParams,
  type GridRowSelectionModel,
  type GridSortModel,
} from "@mui/x-data-grid";
import AddSearchToolbar from "../../components/AddSearchToolbar";
import { Box, Chip } from "@mui/material";
import { useAppFormDialogControls } from "@/lib/useAppFormDialogControls";
import SourceForm, { type WriteSourceFormData } from "./SourceForm";
import type { WriteSourceRequest } from "@finapp/schema";
import { HighlightableDataGrid, highlightClass } from "./HighlightableDataGrid";

const sourceColumns: GridColDef<Source>[] = [
  {
    field: "name",
    headerName: "Name",
    flex: 1,
    renderCell: ({ value, row }) => (
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {value}
        {row.archived && <Chip label="Archived" color="secondary" variant="outlined" />}
      </Box>
    ),
  },
];

const sourceSortModel: GridSortModel = [{ field: "name", sort: "asc" }];

interface SourcesGridProps {
  rowSelectionModel: GridRowSelectionModel;
  handleRowSelectionChange: (rowSelectionModel: GridRowSelectionModel) => void;
  selectedFileFormatId: number | undefined;
}

export default function SourcesGrid({
  rowSelectionModel,
  handleRowSelectionChange,
  selectedFileFormatId,
}: SourcesGridProps) {
  const { data, isPending } = useQuerySources();
  const { openAdd, openEdit, controls } = useAppFormDialogControls<
    WriteSourceRequest,
    WriteSourceFormData
  >({
    createMutation: useCreateSource,
    updateMutation: useUpdateSource,
    deleteMutation: useDeleteSource,
  });
  return (
    <>
      <HighlightableDataGrid
        getRowClassName={(params) =>
          params.row.fileFormatId === selectedFileFormatId ? highlightClass : ""
        }
        onRowDoubleClick={({ row }: GridRowParams<Source>) => {
          openEdit({ sourceType: row.fileFormatId ? "import" : "manual", ...row });
        }}
        loading={isPending}
        rows={data ?? []}
        columns={sourceColumns}
        showToolbar
        disableColumnSorting
        disableColumnMenu
        columnHeaderHeight={0}
        slots={{
          columnHeaders: () => <></>,
          toolbar: () => <AddSearchToolbar title="Sources" onAdd={openAdd} />,
        }}
        sortModel={sourceSortModel}
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={handleRowSelectionChange}
      />
      <SourceForm controls={controls} />
    </>
  );
}
