import { AppQuickFilter } from "@/components/AppQuickFilter";
import { useQuerySources, type Source } from "@/lib/api/source";
import { usePageHeader } from "@/lib/pageHeader";
import { Add } from "@mui/icons-material";
import { ToggleButton, ToggleButtonGroup, Tooltip } from "@mui/material";
import {
  DataGrid,
  Toolbar,
  ToolbarButton,
  type GridColDef,
  type GridFilterModel,
} from "@mui/x-data-grid";
import { useState } from "react";

const columns: GridColDef<Source>[] = [
  {
    field: "name",
    headerName: "Name",
    flex: 1,
    renderCell: ({ row }) => (
      <>
        {row.name}
        {row.archived && " (archived)"}
      </>
    ),
  },
];

interface CustomToolbarProps {
  showArchived: boolean;
  setShowArchived: (value: boolean) => void;
}

function CustomToolbar({ showArchived, setShowArchived }: CustomToolbarProps) {
  return (
    <Toolbar>
      <Tooltip title="Add Source">
        <ToolbarButton>
          <Add fontSize="small" />
        </ToolbarButton>
      </Tooltip>
      <AppQuickFilter />

      <Tooltip title="Filter Status">
        <ToggleButtonGroup
          size="small"
          color="primary"
          value={showArchived}
          exclusive
          onChange={(_, newValue: boolean) => {
            setShowArchived(newValue);
          }}
          aria-label="Filter Status"
        >
          <ToggleButton value={false}>Active</ToggleButton>
          <ToggleButton value={true}>All</ToggleButton>
        </ToggleButtonGroup>
      </Tooltip>
    </Toolbar>
  );
}

export default function Sources() {
  usePageHeader({ title: "Sources" });
  const { data, isPending } = useQuerySources();

  const [showArchived, setShowArchived] = useState(false);

  const filterModel: GridFilterModel = {
    items: showArchived
      ? []
      : [
          {
            id: 1,
            field: "archived",
            operator: "is",
            value: false,
          },
        ],
  };

  return (
    <>
      <DataGrid
        getRowClassName={(params) => (params.row.archived ? "archived-row" : "")}
        sx={(theme) => ({
          "& .archived-row": {
            backgroundColor: theme.palette.action.hover,
            color: theme.palette.text.secondary,
          },
          "& .archived-row:hover": {
            backgroundColor: theme.palette.action.selected,
          },
        })}
        loading={isPending}
        filterModel={filterModel}
        columnVisibilityModel={{
          archived: false,
        }}
        rows={data ?? []}
        columns={columns}
        showToolbar
        disableColumnSorting
        isCellEditable={() => false}
        disableColumnMenu
        slots={{
          toolbar: () => (
            <CustomToolbar showArchived={showArchived} setShowArchived={setShowArchived} />
          ),
        }}
        sortModel={[{ field: "name", sort: "asc" }]}
      />
      {/* <PageSpinner visible={isPending} /> */}
    </>
  );
}
