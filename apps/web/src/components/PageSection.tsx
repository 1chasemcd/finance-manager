import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";
import AppPaper from "./AppPaper";

interface PageSectionProps {
  title: string;
  children: ReactNode;
  noMargin?: true;
}

export default function PageSection({ title, children, noMargin }: PageSectionProps) {
  return (
    <AppPaper>
      <Box
        sx={{
          minHeight: 52,
          display: "flex",
          alignItems: "center",
          p: 0.75,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Typography variant="h6" sx={{ mx: 0.75 }}>
          {title}
        </Typography>
      </Box>
      <Box sx={{ p: noMargin ? 0 : 2 }}>{children}</Box>
    </AppPaper>
  );
}
