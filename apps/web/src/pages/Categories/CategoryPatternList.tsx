import {
  useCreateCategoryPattern,
  useDeleteCategoryPattern,
  type CategoryPattern,
} from "@/lib/api/categoryPattern";
import { theme } from "@/theme";
import { AddCircle, CheckCircle } from "@mui/icons-material";
import { Box, Chip, IconButton, styled, useMediaQuery } from "@mui/material";
import { useId, useState, type KeyboardEventHandler } from "react";

const PatternListContainer = styled("ul")({
  display: "flex",
  flexWrap: "nowrap",
  overflowX: "auto",
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" },
  listStyle: "none",
  width: "100%",
  height: "100%",
  alignItems: "center",
  margin: 0,
  padding: 0,
}) as typeof Box;

const ListItem = styled("li")(({ theme }) => ({
  margin: theme.spacing(0.5),
  padding: 0,
  lineHeight: 0,
  flexShrink: 0,
}));

const PatternInput = styled("input")({
  border: "none",
  outline: "none",
  background: "transparent",
  font: "inherit",
  color: "inherit",
  fieldSizing: "content",
});

function PatternListAdd({ categoryId }: { categoryId: number }) {
  const createPattern = useCreateCategoryPattern();
  const [newPattern, setNewPattern] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const inputId = useId();
  const chipId = useId();

  const closeAdding = () => {
    setNewPattern("");
    setIsAdding(false);
  };

  const resetAdding = () => {
    setNewPattern("");
  };

  const savePattern = (closeAfter = false) => {
    const pattern = newPattern.trim();
    if (!pattern) {
      resetAdding();
      return;
    }
    createPattern.mutate(
      { pattern, categoryId },
      {
        onSuccess: () => (closeAfter ? closeAdding() : resetAdding()),
      },
    );
  };

  return isAdding ? (
    <Chip
      slotProps={{ root: { id: chipId } }}
      label={
        <PatternInput
          id={inputId}
          autoFocus
          value={newPattern}
          onChange={(e) => setNewPattern(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Tab" && newPattern.trim()) e.preventDefault();
            if (e.key === "Enter" || e.key === "Tab") savePattern();
            if (e.key === "Escape") closeAdding();
          }}
          onBlur={(e) => {
            if (e.relatedTarget?.id !== chipId) closeAdding();
          }}
        />
      }
      onDelete={() => savePattern(true)}
      deleteIcon={<CheckCircle fontSize="small" />}
    />
  ) : (
    <IconButton
      onKeyDown={(e) => e.stopPropagation()}
      aria-label="Add Pattern"
      onClick={() => setIsAdding(true)}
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
  );
}

export function PatternList({
  categoryId,
  patterns,
}: {
  categoryId: number;
  patterns: CategoryPattern[];
}) {
  const deletePattern = useDeleteCategoryPattern();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  function excludeMobile<T>(data: T) {
    if (isMobile) return undefined;
    return data;
  }

  return (
    <PatternListContainer>
      {patterns.map((p) => (
        <ListItem key={p.id}>
          <Chip
            label={p.pattern}
            clickable
            onKeyDown={excludeMobile<KeyboardEventHandler>((e) => {
              e.stopPropagation();
              if (e.key === " " || e.key === "Backspace" || e.key === "Delete")
                deletePattern.mutate(p.id);
            })}
            onDelete={excludeMobile(() => deletePattern.mutate(p.id))}
          />
        </ListItem>
      ))}
      {!isMobile && (
        <ListItem>
          <PatternListAdd categoryId={categoryId} />
        </ListItem>
      )}
    </PatternListContainer>
  );
}
