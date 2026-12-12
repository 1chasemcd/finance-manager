import { usePageHeader } from "@/lib/pageHeader";
// import { Alert, Button, TextField, ToggleButton, ToggleButtonGroup, Tooltip } from "@mui/material";
// import { Add } from "@mui/icons-material";
// import { updateSourceSchema } from "@finapp/schema";
// import { useAppForm } from "@/lib/appForm";
// import {
//   useDeleteSource,
//   useQuerySources,
//   useUpdateSource,
//   type Source,
// } from "@/lib/api/source";
// import { useWatch } from "react-hook-form";
// import {
//   useEditFormDialogControls,
//   type EditFormDialogControls,
// } from "@/components/EditFormDialog/useEditFormDialogControls";
// import { EditFormDialog } from "@/components/EditFormDialog/EditFormDialog";
// import { DataGrid, Toolbar, ToolbarButton } from "@mui/x-data-grid";
// import type { GridColDef, GridFilterModel, GridRowParams } from "@mui/x-data-grid";
// import { AppQuickFilter } from "@/components/AppQuickFilter";
// import { useState } from "react";

// const columns: GridColDef<Source>[] = [
//   {
//     field: "name",
//     headerName: "Name",
//     flex: 1,
//     renderCell: ({ row }) => (
//       <>
//         {row.name}
//         {row.archived && " (archived)"}
//       </>
//     ),
//   },
//   { field: "description", headerName: "Description", flex: 2 },
//   { field: "archived", headerName: "Archived", flex: 0.2, type: "boolean" },
// ];
// function SourceEdit({ controls }: { controls: EditFormDialogControls }) {
//   const form = useAppForm({
//     schema: updateSourceSchema,
//   });
//   const { register, setValue, control } = form;
//   const isArchived = useWatch({
//     control,
//     name: "archived",
//   });
//   return (
//     <EditFormDialog
//       form={form}
//       controls={controls}
//       useQueryEntity={useQuerySource}
//       useUpdateEntity={useUpdateSource}
//       useDeleteEntity={useDeleteSource}
//     >
//       <TextField {...register("name")} fullWidth disabled={isArchived} />
//       <Alert
//         severity="info"
//         action={
//           <Button
//             size="small"
//             color="inherit"
//             onClick={() => {
//               setValue("archived", !isArchived);
//             }}
//           >
//             {isArchived ? "Reactivate" : "Archive"}
//           </Button>
//         }
//       >
//         Source is {isArchived ? "archived" : "active"}.
//       </Alert>
//     </EditFormDialog>
//   );
// }

// interface CustomToolbarProps {
//   showArchived: boolean;
//   setShowArchived: (value: boolean) => void;
// }

// function CustomToolbar({ showArchived, setShowArchived }: CustomToolbarProps) {
//   return (
//     <Toolbar>
//       <Tooltip title="Add Source">
//         <ToolbarButton>
//           <Add fontSize="small" />
//         </ToolbarButton>
//       </Tooltip>
//       <AppQuickFilter />

//       <Tooltip title="Filter Status">
//         <ToggleButtonGroup
//           size="small"
//           color="primary"
//           value={showArchived}
//           exclusive
//           onChange={(_, newValue: boolean) => {
//             setShowArchived(newValue);
//           }}
//           aria-label="Filter Status"
//         >
//           <ToggleButton value={false}>Active</ToggleButton>
//           <ToggleButton value={true}>All</ToggleButton>
//         </ToggleButtonGroup>
//       </Tooltip>
//     </Toolbar>
//   );
// }

// function Sources() {
//   usePageHeader({
//     title: "Sources",
//   });

//   const [showArchived, setShowArchived] = useState(false);

//   const filterModel: GridFilterModel = {
//     items: showArchived
//       ? []
//       : [
//           {
//             id: 1,
//             field: "archived",
//             operator: "is",
//             value: false,
//           },
//         ],
//   };

//   const { startEdit, controls } = useEditFormDialogControls();
//   const { data, isPending } = useQuerySources();

//   return (
//     <>
//       <DataGrid
//         getRowClassName={(params) => (params.row.archived ? "archived-row" : "")}
//         sx={(theme) => ({
//           "& .archived-row": {
//             backgroundColor: theme.palette.action.hover,
//             color: theme.palette.text.secondary,
//           },
//           "& .archived-row:hover": {
//             backgroundColor: theme.palette.action.selected,
//           },
//         })}
//         onRowDoubleClick={(row: GridRowParams) => {
//           startEdit(Number(row.id));
//         }}
//         loading={isPending}
//         filterModel={filterModel}
//         columnVisibilityModel={{
//           archived: false,
//         }}
//         rows={data ?? []}
//         columns={columns}
//         showToolbar
//         disableColumnSorting
//         isCellEditable={() => false}
//         disableColumnMenu
//         slots={{
//           toolbar: () => (
//             <CustomToolbar showArchived={showArchived} setShowArchived={setShowArchived} />
//           ),
//         }}
//         sortModel={[{ field: "name", sort: "asc" }]}
//       />
//       <SourceEdit controls={controls} />
//       {/* <PageSpinner visible={isPending} /> */}
//     </>
//   );
// }

// export default Sources;

export default function Sources() {
  usePageHeader({ title: "Import Batch" });
  return <>Sources Works!</>;
}
