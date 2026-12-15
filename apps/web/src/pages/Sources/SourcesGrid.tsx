import { useDeleteSource, useQuerySources, useUpdateSource, type Source } from "@/lib/api/source";
import { DataGrid, type GridColDef, type GridRowParams } from "@mui/x-data-grid";
import SourcesToolbar from "./SourcesToolbar";
import { Alert, Box, Button, Chip, TextField } from "@mui/material";
import {
  useEditFormDialogControls,
  type EditFormDialogControls,
} from "@/components/AppFormDialog/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { updateSourceSchema, type UpdateSourceRequest } from "@finapp/schema";
import { useWatch } from "react-hook-form";
import { EditFormDialog } from "@/components/AppFormDialog/AppFormDialog";
import AppAutocomplete from "@/components/AppAutocomplete";
import { userAutocomplete } from "@/lib/autocompletePoviders";

function SourceEdit({ controls }: { controls: EditFormDialogControls<UpdateSourceRequest> }) {
  const form = useAppForm({
    schema: updateSourceSchema,
  });
  const { register, registerAutocomplete, setValue, control } = form;
  const isArchived = useWatch({
    control,
    name: "archived",
  });
  return (
    <EditFormDialog
      form={form}
      controls={controls}
      useUpdateEntity={useUpdateSource}
      useDeleteEntity={useDeleteSource}
    >
      <TextField {...register("name")} fullWidth />
      <AppAutocomplete {...registerAutocomplete("ownerId")} provider={userAutocomplete} />
      <Alert
        severity="info"
        action={
          <Button
            size="small"
            color="inherit"
            onClick={() => {
              setValue("archived", !isArchived);
            }}
          >
            {isArchived ? "Reactivate" : "Archive"}
          </Button>
        }
      >
        Source is {isArchived ? "archived" : "active"}.
      </Alert>
    </EditFormDialog>
  );
}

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
  const { openEdit, controls } = useEditFormDialogControls<UpdateSourceRequest>();

  return (
    <>
      <DataGrid
        onRowDoubleClick={(e: GridRowParams<Source>) => {
          openEdit(e.row);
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
          toolbar: () => <SourcesToolbar title="Sources" />,
        }}
        sortModel={[{ field: "name", sort: "asc" }]}
      />
      <SourceEdit controls={controls} />
    </>
  );
}
