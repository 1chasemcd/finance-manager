import { usePageHeader } from "@/lib/pageHeader";
import { Box } from "@mui/material";
import FileFormatsGrid from "./FileFormatsGrid";
import SourcesGrid from "./SourcesGrid";
import { useState } from "react";
import type { GridRowSelectionModel } from "@mui/x-data-grid";

const emptySelection: () => GridRowSelectionModel = () => ({
  type: "include",
  ids: new Set(),
});

export default function Sources() {
  usePageHeader({ title: "Sources" });

  const [sourcesSelection, setSourcesSelection] = useState(emptySelection());

  const [fileFormatSelection, setFileFormatSelection] = useState(emptySelection());

  const [selectedSource, setSelectedSource] = useState<number>();
  const [selectedFileFormat, setSelectedFileFormat] = useState<number>();

  const handleSourceSelectionChange = (selection: GridRowSelectionModel) => {
    setSourcesSelection(selection);
    setFileFormatSelection(emptySelection());
    setSelectedFileFormat(undefined);
    setSelectedSource(selection.ids.values().next().value as number | undefined);
  };

  const handleFileFormatSelectionChange = (selection: GridRowSelectionModel) => {
    setFileFormatSelection(selection);
    setSourcesSelection(emptySelection());
    setSelectedSource(undefined);
    setSelectedFileFormat(selection.ids.values().next().value as number | undefined);
  };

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
      <SourcesGrid
        selectedFileFormatId={selectedFileFormat}
        rowSelectionModel={sourcesSelection}
        handleRowSelectionChange={handleSourceSelectionChange}
      />
      <FileFormatsGrid
        selectedSourceId={selectedSource}
        rowSelectionModel={fileFormatSelection}
        handleRowSelectionChange={handleFileFormatSelectionChange}
      />
    </Box>
  );
}
