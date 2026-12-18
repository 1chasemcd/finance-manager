import { Box, Collapse, IconButton, Typography } from "@mui/material";
import { useState, type ReactNode } from "react";
import AppPaper from "./AppPaper";
import { ExpandLess, ExpandMore } from "@mui/icons-material";

interface PageSectionProps {
  title: string;
  children: ReactNode;
  noMargin?: true;
  collapsible?: boolean;
}

export default function PageSection({ title, children, noMargin, collapsible }: PageSectionProps) {
  const [collapsed, setCollapsed] = useState(false);
  const toggleCollapsed = () => collapsible && setCollapsed((c) => !c);
  return (
    <AppPaper>
      <Box
        onClick={toggleCollapsed}
        sx={{
          minHeight: 51,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 0.75,
        }}
      >
        <Typography variant="h6" sx={{ mx: 0.75 }}>
          {title}
        </Typography>
        {collapsible && (
          <IconButton size="small">{collapsed ? <ExpandMore /> : <ExpandLess />}</IconButton>
        )}
      </Box>
      <Collapse in={!collapsed || !collapsible}>
        <Box sx={{ p: noMargin ? 0 : 2, borderTop: 1, borderColor: "divider" }}>{children}</Box>
      </Collapse>
    </AppPaper>
  );
}
