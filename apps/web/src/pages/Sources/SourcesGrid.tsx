import {
  useCreateSource,
  useDeleteSource,
  useQuerySources,
  useUpdateSource,
  type Source,
} from "@/lib/api/source";
import { DataGrid, type GridColDef, type GridRowParams } from "@mui/x-data-grid";
import SourcesToolbar from "./SourcesToolbar";
import { Box, Chip } from "@mui/material";
import { useAppFormDialogControls } from "@/components/AppFormDialog/useAppFormDialogControls";
import SourceEditForm from "./SourceEditForm";
import SourceAddForm from "./SourceAddForm";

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

export default function SourcesGrid() {
  const { data, isPending } = useQuerySources();
  const { openEdit, controls: editControls } = useAppFormDialogControls({
    updateMutation: useUpdateSource,
    deleteMutation: useDeleteSource,
  });

  const { openAdd, controls: addControls } = useAppFormDialogControls({
    createMutation: useCreateSource,
  });

  return (
    <>
      <DataGrid
        onRowDoubleClick={({ row }: GridRowParams<Source>) => {
          openEdit(row);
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
          toolbar: () => <SourcesToolbar title="Sources" onAdd={openAdd} />,
        }}
        sortModel={[{ field: "name", sort: "asc" }]}
      />
      <SourceEditForm controls={editControls} />
      <SourceAddForm controls={addControls} />
    </>
  );
}
