import { alpha, styled } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

export const highlightClass = "highlight";

export const HighlightableDataGrid = styled(DataGrid)(({ theme }) => ({
  "& .highlight": {
    backgroundColor: alpha(theme.palette.secondary.main, 0.08),
  },
  "& .highlight:hover": {
    backgroundColor: alpha(theme.palette.secondary.main, 0.13),
  },
})) as typeof DataGrid;
