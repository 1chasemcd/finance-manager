import AddSearchToolbar from "@/components/AddSearchToolbar";
import {
  useCreateCategory,
  useDeleteCategory,
  useQueryCategories,
  useUpdateCategory,
  type Category,
} from "@/lib/api/category";
import { useQueryCategoryPatterns, type CategoryPattern } from "@/lib/api/categoryPattern";
import { usePageHeader } from "@/lib/pageHeader";
import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
  type GridRowParams,
  type GridSortModel,
} from "@mui/x-data-grid";
import { useMemo } from "react";
import { PatternList } from "./CategoryPatternList";
import { useAppFormDialogControls } from "@/lib/useAppFormDialogControls";
import { CategoryAddForm, CategoryEditForm } from "./CategoryForm";
import { createCategorySchema, updateCategorySchema } from "@/lib/schema/category";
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

  const { openAdd, controls: addControls } = useAppFormDialogControls<typeof createCategorySchema>({
    createMutation: useCreateCategory,
  });
  const { openEdit, controls: editControls } = useAppFormDialogControls<
    typeof updateCategorySchema
  >({
    updateMutation: useUpdateCategory,
    deleteMutation: useDeleteCategory,
  });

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
        onRowDoubleClick={({ row }: GridRowParams<Category>) => openEdit(row)}
        showToolbar
        disableColumnSorting
        disableColumnMenu
        columnHeaderHeight={0}
        slots={{
          columnHeaders: () => <></>,
          toolbar: () => <AddSearchToolbar title="Categories" onAdd={() => openAdd()} />,
        }}
        sortModel={sortModel}
      />
      <CategoryAddForm controls={addControls} />
      <CategoryEditForm controls={editControls} />
    </>
  );
}

export default Categories;
