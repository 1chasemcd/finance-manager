import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import type { EntityDisplayProvider } from "../entityDisplayProviders";
import { formatFieldName } from "./formatFieldName";

type ColumnOptions<T extends GridValidRowModel> = Omit<GridColDef<T>, "field">;

export function column<T extends GridValidRowModel>(
  field: keyof T,
  augments?: ColumnOptions<T>,
): GridColDef<T> {
  return {
    field: field as string,
    headerName: formatFieldName(field as string),
    flex: 1,
    minWidth: 80,
    ...(augments ?? {}),
  };
}

const formatDate = (date: string) => {
  const [year, month, day] = date.split("-");
  return `${month ?? "00"}/${day ?? "00"}/${year ?? "0000"}`;
};

export function dateColumn<T extends GridValidRowModel>(
  field: keyof T,
  augments?: ColumnOptions<T>,
): GridColDef<T> {
  return column(field, {
    valueGetter: formatDate,
    headerAlign: "right",
    align: "right",
    ...augments,
  });
}

const formatCurrency = (cents: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    currencySign: "accounting",
  }).format(cents / 100);
};

export function currencyColumn<T extends GridValidRowModel>(
  field: keyof T,
  augments?: ColumnOptions<T>,
): GridColDef<T> {
  return column(field, {
    valueGetter: formatCurrency,
    headerAlign: "right",
    align: "right",
    ...augments,
  });
}

export function useEntityColumn<T extends GridValidRowModel, Entity extends { id: number }>(
  field: keyof T,
  provider: EntityDisplayProvider<Entity>,
  augments?: ColumnOptions<T>,
): GridColDef<T> {
  const { data } = provider.useQuery({});
  return column(field, {
    valueGetter: (value: unknown) => {
      const entity = data?.find((x) => x.id === value);
      return entity ? provider.display(entity) : "";
    },
    ...augments,
  });
}
