import AddSearchToolbar from "@/components/AddSearchToolbar";
import { useQueryCategories, type Category } from "@/lib/api/category";
import { useQueryCategoryPatterns, type CategoryPattern } from "@/lib/api/categoryPattern";
import { usePageHeader } from "@/lib/pageHeader";
import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
  type GridSortModel,
} from "@mui/x-data-grid";
import { useMemo } from "react";
import { PatternList } from "./CategoryPatternList";

type CategoryGridRow = Category & { patterns: CategoryPattern[] };

const columns: GridColDef<CategoryGridRow>[] = [
  {
    field: "name",
    headerName: "Name",
    maxWidth: 200,
    flex: 2,
  },
  {
    field: "patterns",
    headerName: "Patterns",
    flex: 3,
    renderCell: ({ value, row }: GridRenderCellParams<CategoryGridRow, CategoryPattern[]>) => (
      <PatternList categoryId={row.id} patterns={value ?? []} />
    ),
  },
];

const sortModel: GridSortModel = [{ field: "name", sort: "asc" }];
function Categories() {
  usePageHeader({ title: "Categories" });
  const { data: categories, isPending: categoriesPending } = useQueryCategories();
  const { data: patterns, isPending: patternsPending } = useQueryCategoryPatterns();

  const rows: CategoryGridRow[] | undefined = useMemo(
    () =>
      categories?.map((category) => ({
        ...category,
        patterns: (patterns ?? []).filter((pattern) => pattern.categoryId === category.id),
      })),
    [categories, patterns],
  );

  return (
    <>
      <DataGrid
        loading={categoriesPending || patternsPending}
        rows={rows ?? []}
        columns={columns}
        showToolbar
        disableColumnSorting
        disableColumnMenu
        slots={{
          toolbar: () => (
            <AddSearchToolbar
              title="Categories"
              onAdd={() => {
                return;
              }}
            />
          ),
        }}
        sortModel={sortModel}
      />
    </>
  );
}

export default Categories;
