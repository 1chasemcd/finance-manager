import AddSearchToolbar from "@/components/AddSearchToolbar";
import { useQueryCategories, type Category } from "@/lib/api/category";
import { usePageHeader } from "@/lib/pageHeader";
import { Box, Chip, styled } from "@mui/material";
import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
  type GridSortModel,
} from "@mui/x-data-grid";
import { useMemo } from "react";

interface PatternEntry {
  id: number;
  pattern: string;
}
type CategoryGridRow = Category & { patterns: PatternEntry[] };

const ListItem = styled("li")(({ theme }) => ({
  margin: theme.spacing(0.5),
  padding: 0,
  lineHeight: 0,
}));

function PatternList({ patterns }: { patterns: PatternEntry[] }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        listStyle: "none",
        height: "100%",
        alignItems: "center",
        m: 0,
        p: 0,
      }}
      component="ul"
    >
      {patterns.map((p) => (
        <ListItem key={p.id}>
          <Chip
            label={p.pattern}
            onDelete={() => {
              return;
            }}
          />
        </ListItem>
      ))}
      {/*TODO add icon here*/}
    </Box>
  );
}

const columns: GridColDef<CategoryGridRow>[] = [
  {
    field: "name",
    headerName: "Name",
    width: 200,
  },
  {
    field: "patterns",
    headerName: "Patterns",
    flex: 1,
    renderCell: ({ value }: GridRenderCellParams<CategoryGridRow, PatternEntry[]>) => (
      <PatternList patterns={value ?? []} />
    ),
  },
];

const sortModel: GridSortModel = [{ field: "name", sort: "asc" }];
const patterns = [
  { id: 1, pattern: "abc", categoryId: 4 },
  { id: 2, pattern: "def", categoryId: 4 },
  { id: 3, pattern: "ghi", categoryId: 4 },
  { id: 4, pattern: "jkl", categoryId: 2 },
  { id: 1, pattern: "mnop$ 123", categoryId: 2 },
];
const patternsPending = false;
function Categories() {
  usePageHeader({ title: "Categories" });
  const { data: categories, isPending: categoriesPending } = useQueryCategories();
  // const { data: patterns, isPending: patternsPending } = useQueryCategoryPatterns();

  const rows: CategoryGridRow[] | undefined = useMemo(
    () =>
      categories?.map((c) => ({
        ...c,
        patterns: patterns
          .filter((p) => p.categoryId === c.id)
          .map(({ categoryId, ...rest }) => rest),
      })),
    [categories],
  );

  return (
    <>
      <DataGrid
        loading={categoriesPending && patternsPending}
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
