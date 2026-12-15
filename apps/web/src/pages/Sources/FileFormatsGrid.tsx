import { useQueryFileFormats, type FileFormat } from "@/lib/api/fileFormat";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import SourcesToolbar from "./SourcesToolbar";

const fileFormatColumns: GridColDef<FileFormat>[] = [
  {
    field: "name",
    headerName: "Name",
    flex: 1,
  },
];

export default function FileFormatsGrid() {
  const { data, isPending } = useQueryFileFormats();

  return (
    <>
      <DataGrid
        loading={isPending}
        rows={data ?? []}
        columns={fileFormatColumns}
        showToolbar
        disableColumnSorting
        disableColumnMenu
        columnHeaderHeight={0}
        slots={{
          columnHeaders: () => <></>,
          toolbar: () => <SourcesToolbar title="File Formats" onAdd={() => {}} />,
        }}
        sortModel={[{ field: "name", sort: "asc" }]}
      />
    </>
  );
}
