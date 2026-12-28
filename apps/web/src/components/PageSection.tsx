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

const contentWrapperSx = (noMargin: boolean | undefined) => ({
  p: noMargin ? 0 : 2,
  borderTop: 1,
  borderColor: "divider",
});

export default function PageSection({ title, children, noMargin, collapsible }: PageSectionProps) {
  const [collapsed, setCollapsed] = useState(false);
  const toggleCollapsed = () => collapsible && setCollapsed((c) => !c);
  return (
    <AppPaper sx={{ maxHeight: "100%", display: "flex", flexDirection: "column" }}>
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
      {collapsible ? (
        <Collapse in={!collapsed} component={Box} sx={contentWrapperSx(noMargin)}>
          {children}
        </Collapse>
      ) : (
        <Box
          sx={{
            ...contentWrapperSx(noMargin),
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
          }}
        >
          {children}
        </Box>
      )}
    </AppPaper>
  );
}
