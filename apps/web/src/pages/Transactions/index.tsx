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
import { column, currencyColumn, dateColumn, useEntityColumn } from "@/lib/ui/columns";
import {
  batchDisplayProvider,
  budgetDisplayProvider,
  categoryDisplayProvider,
  sourceDisplayProvider,
} from "@/lib/entityDisplayProviders";

type TransactionPaginationModel = SearchTransactionsRequestInput["pagination"];
type TransactionFilterModel = SearchTransactionsRequestInput["filter"];

export default function Transactions() {
  usePageHeader({ title: "Transactions" });

  const columns: GridColDef<Transaction>[] = [
    { ...column("summary"), flex: 3, minWidth: 200 },
    dateColumn("date"),
    currencyColumn("amount"),
    useEntityColumn("categoryId", categoryDisplayProvider),
    useEntityColumn("sourceId", sourceDisplayProvider),
    useEntityColumn("batchId", batchDisplayProvider),
    useEntityColumn("budgetId", budgetDisplayProvider),
  ];

  const [pagination, setPagination] = useState<TransactionPaginationModel>({
    page: 0,
    pageSize: 50,
  });
  const [filter, setFilter] = useState<TransactionFilterModel>({});

  const queryOptions = useMemo(() => ({ pagination, filter }), [pagination, filter]);
  const { data, isPending } = useQueryTransactions(queryOptions);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column-reverse", sm: "row" },
        gap: 2,
        width: "100%",
        height: { xs: "100%", sm: "100%" },
      }}
    >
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
        pageSizeOptions={[10, 25, 50]}
      />
      <Box>
        <Filters setFilter={setFilter} />
      </Box>
    </Box>
  );
}
