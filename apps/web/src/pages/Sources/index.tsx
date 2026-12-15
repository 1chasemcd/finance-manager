import { usePageHeader } from "@/lib/pageHeader";
import { Box } from "@mui/material";
import FileFormatsGrid from "./FileFormatsGrid";
import SourcesGrid from "./SourcesGrid";

export default function Sources() {
  usePageHeader({ title: "Sources" });
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        gap: 2,
        width: "100%",
        height: "100%",
      }}
    >
      <SourcesGrid />
      <FileFormatsGrid />
    </Box>
  );
}
