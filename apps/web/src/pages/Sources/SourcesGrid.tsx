import {
  useCreateSource,
  useDeleteSource,
  useQuerySources,
  useUpdateSource,
  type Source,
} from "@/lib/api/source";
import { DataGrid, type GridColDef, type GridRowParams } from "@mui/x-data-grid";
import SourcesToolbar from "./SourcesToolbar";
import { Alert, Box, Button, Chip, TextField } from "@mui/material";
import { useAppForm } from "@/lib/appForm";
import {
  createSourceSchema,
  updateSourceSchema,
  type CreateSourceRequest,
  type UpdateSourceRequest,
} from "@finapp/schema";
import { useWatch } from "react-hook-form";
import { EditFormDialog } from "@/components/AppFormDialog/AppFormDialog";
import AppAutocomplete from "@/components/AppAutocomplete";
import { userAutocomplete } from "@/lib/autocompletePoviders";
import {
  useAppFormDialogControls,
  type AppFormDialogControls,
} from "@/components/AppFormDialog/useAppFormDialogControls";

function SourceEdit({ controls }: { controls: AppFormDialogControls<UpdateSourceRequest> }) {
  const form = useAppForm({
    schema: updateSourceSchema,
  });
  const { register, registerAutocomplete, setValue, control } = form;
  const isArchived = useWatch({
    control,
    name: "archived",
  });
  return (
    <EditFormDialog form={form} controls={controls}>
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

function SourceAdd({ controls }: { controls: AppFormDialogControls<CreateSourceRequest> }) {
  const form = useAppForm({
    schema: createSourceSchema,
  });
  const { register, registerAutocomplete } = form;
  return (
    <EditFormDialog form={form} controls={controls}>
      <TextField {...register("name")} fullWidth />
      <AppAutocomplete {...registerAutocomplete("ownerId")} provider={userAutocomplete} />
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
  const { openEdit, controls: editControls } = useAppFormDialogControls<UpdateSourceRequest>({
    updateMutation: useUpdateSource,
    deleteMutation: useDeleteSource,
  });

  const { openAdd, controls: addControls } = useAppFormDialogControls<CreateSourceRequest>({
    createMutation: useCreateSource,
  });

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
          toolbar: () => <SourcesToolbar title="Sources" onAdd={openAdd} />,
        }}
        sortModel={[{ field: "name", sort: "asc" }]}
      />
      <SourceEdit controls={editControls} />
      <SourceAdd controls={addControls} />
    </>
  );
}
