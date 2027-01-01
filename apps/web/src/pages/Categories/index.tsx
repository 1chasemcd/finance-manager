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
import { CategoryForm, openCategoryForm } from "./CategoryForm";
import { column } from "@/lib/ui/columns";

type CategoryGridRow = Category & { patterns: CategoryPattern[] };

const columns: GridColDef<CategoryGridRow>[] = [
  {
    ...column("name"),
    flex: 0,
  },
  {
    ...column("patterns"),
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
        onRowDoubleClick={() => openCategoryForm()}
        showToolbar
        disableColumnSorting
        disableColumnMenu
        columnHeaderHeight={0}
        slots={{
          columnHeaders: () => <></>,
          toolbar: () => <AddSearchToolbar title="Categories" onAdd={() => openCategoryForm()} />,
        }}
        sortModel={sortModel}
      />
      <CategoryForm />
    </>
  );
}

export default Categories;
