import {
  useQueryTransactions,
  type SearchTransactionsRequestInput,
  type Transaction,
} from "@/lib/api/transaction";
import { usePageHeader } from "@/lib/pageHeader";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { useMemo, useState } from "react";
import Filters from "./Filters";
import { Box } from "@mui/material";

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
    pageSize: 50,
  });
  const [filter, _setFilter] = useState<TransactionFilterModel>({});

  const queryOptions = useMemo(() => ({ pagination, filter }), [pagination, filter]);
  const { data, isPending } = useQueryTransactions(queryOptions);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column" },
        gap: 2,
        width: "100%",
        height: "100%",
      }}
    >
      <Filters />
      <DataGrid
        loading={isPending}
        rows={data?.transactions ?? []}
        rowCount={data?.count ?? 703}
        columns={columns}
        disableColumnSorting
        disableColumnFilter
        disableColumnMenu
        paginationMode="server"
        paginationModel={pagination}
        onPaginationModelChange={setPagination}
        slots={{}}
      />
    </Box>
  );
}
