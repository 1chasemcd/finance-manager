import AddSearchToolbar from "@/components/AddSearchToolbar";
import { useQueryCategories, type Category } from "@/lib/api/category";
import {
  useCreateCategoryPattern,
  useDeleteCategoryPattern,
  useQueryCategoryPatterns,
  type CategoryPattern,
} from "@/lib/api/categoryPattern";
import { usePageHeader } from "@/lib/pageHeader";
import { theme } from "@/theme";
import { AddCircle, CheckCircle } from "@mui/icons-material";
import { Box, Chip, IconButton, styled, useMediaQuery } from "@mui/material";
import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
  type GridSortModel,
} from "@mui/x-data-grid";
import { useMemo, useState } from "react";

type CategoryGridRow = Category & { patterns: CategoryPattern[] };

const ListItem = styled("li")(({ theme }) => ({
  margin: theme.spacing(0.5),
  padding: 0,
  lineHeight: 0,
  flexShrink: 0,
}));

function PatternList({
  categoryId,
  patterns,
}: {
  categoryId: number;
  patterns: CategoryPattern[];
}) {
  const deletePattern = useDeleteCategoryPattern();
  const createPattern = useCreateCategoryPattern();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [isAdding, setIsAdding] = useState(false);
  const [newPattern, setNewPattern] = useState("");

  const openAdding = () => {
    setIsAdding(true);
  };
  const closeAdding = () => {
    setNewPattern("");
    setIsAdding(false);
  };

  const resetAdding = () => {
    setNewPattern("");
  };
  const savePattern = () => {
    const pattern = newPattern.trim();
    if (!pattern) {
      resetAdding();
      return;
    }
    createPattern.mutate(
      { pattern, categoryId },
      {
        onSuccess: resetAdding,
      },
    );
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "nowrap",
        overflowX: "auto",
        scrollbarWidth: "none",
        "&::-webkit-scrollbar": { display: "none" },
        listStyle: "none",
        width: "100%",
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
            clickable
            onKeyDown={(e) => {
              if (isMobile) return;
              e.stopPropagation();
              if (e.key === " " || e.key === "Backspace" || e.key === "Delete")
                deletePattern.mutate(p.id);
            }}
            onDelete={
              isMobile
                ? undefined
                : () => {
                    deletePattern.mutate(p.id);
                  }
            }
          />
        </ListItem>
      ))}
      {!isMobile && (
        <ListItem>
          {isAdding ? (
            <Chip
              label={
                <input
                  autoFocus
                  value={newPattern}
                  onChange={(e) => {
                    setNewPattern(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === "Tab" && newPattern.trim()) e.preventDefault();
                    if (e.key === "Enter" || e.key === "Tab") savePattern();
                    if (e.key === "Escape") closeAdding();
                  }}
                  onBlur={closeAdding}
                  style={{
                    border: "none",
                    outline: "none",
                    background: "transparent",
                    font: "inherit",
                    color: "inherit",
                    fieldSizing: "content",
                  }}
                />
              }
              onDelete={savePattern}
              deleteIcon={<CheckCircle fontSize="small" />}
            />
          ) : (
            <IconButton
              onKeyDown={(e) => {
                e.stopPropagation();
              }}
              aria-label="Add pattern"
              onClick={openAdding}
              sx={{
                opacity: 0,
                transition: (theme) => theme.transitions.create("opacity"),
                ".MuiDataGrid-row:hover &, .MuiDataGrid-row.Mui-selected &, &:focus-visible": {
                  opacity: 1,
                },
              }}
            >
              <AddCircle />
            </IconButton>
          )}
        </ListItem>
      )}
    </Box>
  );
}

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
