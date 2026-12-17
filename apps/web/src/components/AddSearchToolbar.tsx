import { AppQuickFilter } from "@/components/AppQuickFilter";
import { Add } from "@mui/icons-material";
import { Box, Tooltip, Typography } from "@mui/material";
import { Toolbar, ToolbarButton } from "@mui/x-data-grid";

export default function AddSearchToolbar({ title, onAdd }: { title: string; onAdd: () => void }) {
  return (
    <Toolbar
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      <Typography
        variant="h6"
        sx={{
          mx: 0.75,
          minWidth: 0,
          flexShrink: 1,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {title}
      </Typography>

      <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
        <Tooltip title="Add">
          <ToolbarButton onClick={onAdd}>
            <Add fontSize="small" />
          </ToolbarButton>
        </Tooltip>
        <AppQuickFilter />
      </Box>
    </Toolbar>
  );
}
