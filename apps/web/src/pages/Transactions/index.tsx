import {
  useQueryTransactions,
  type SearchTransactionsRequestInput,
  type Transaction,
} from "@/lib/api/transaction";
import { usePageHeader } from "@/lib/pageHeader";
import { DataGrid, type GridColDef, type GridFilterModel } from "@mui/x-data-grid";
import { useCallback, useMemo, useState } from "react";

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

type TransactionPaginationModel = SearchTransactionsRequestInput["pagination"];
type TransactionFilterModel = SearchTransactionsRequestInput["filter"];

export default function Transactions() {
  usePageHeader({ title: "Transactions" });

  const [pagination, setPagination] = useState<TransactionPaginationModel>({
    page: 0,
    pageSize: 5,
  });
  const [filter, setFilter] = useState<TransactionFilterModel>({});

  const onFilterChange = useCallback((_filterModel: GridFilterModel) => {
    setFilter({}); // TODO
  }, []);

  const queryOptions = useMemo(() => ({ pagination, filter }), [pagination, filter]);
  const { data, isPending } = useQueryTransactions(queryOptions);

  return (
    <>
      <DataGrid
        loading={isPending}
        rows={data?.transactions ?? []}
        rowCount={data?.count ?? 703}
        columns={columns}
        disableColumnSorting
        disableColumnMenu
        filterMode="server"
        paginationModel={pagination}
        onPaginationModelChange={setPagination}
        onFilterModelChange={onFilterChange}
        slots={{}}
      />
    </>
  );
}
