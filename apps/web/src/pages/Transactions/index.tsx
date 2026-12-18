import { useQueryTransactions, type Transaction } from "@/lib/api/transaction";
import { usePageHeader } from "@/lib/pageHeader";
import { DataGrid, type GridColDef, type GridSortModel } from "@mui/x-data-grid";

const columns: GridColDef<Transaction>[] = [
  {
    field: "summary",
    headerName: "Summary",
    flex: 3,
  },
  {
    field: "date",
    headerName: "Date",
    flex: 1,
  },
  {
    field: "amount",
    headerName: "Amount",
    flex: 1,
  },
  {
    field: "categoryId",
    headerName: "Category",
    flex: 1,
  },
  {
    field: "sourceId",
    headerName: "Source",
    flex: 1,
  },
  {
    field: "batchId",
    headerName: "Batch",
    flex: 1,
  },
];

const sortModel: GridSortModel = [{ field: "date", sort: "desc" }];

export default function Transactions() {
  usePageHeader({ title: "Transactions" });
  const { data, isPending } = useQueryTransactions({});
  return (
    <>
      <DataGrid
        loading={isPending}
        rows={data?.transactions ?? []}
        columns={columns}
        disableColumnSorting
        disableColumnMenu
        slots={{}}
        sortModel={sortModel}
      />
    </>
  );
}
