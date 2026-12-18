import AppAutocomplete from "@/components/AppAutocomplete";
import PageSection from "@/components/PageSection";
import type { SearchTransactionsRequestInput } from "@/lib/api/transaction";
import { useAppForm } from "@/lib/appForm";
import { categoryAutocomplete, sourceAutocomplete } from "@/lib/autocompletePoviders";
import { theme } from "@/theme";
import { Box, Button, Divider, styled, TextField, useMediaQuery } from "@mui/material";
import { useId } from "react";
import z from "zod";

const FilterContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(2),
  flexDirection: "column",
  padding: theme.spacing(2),
  [theme.breakpoints.down("sm")]: {
    maxHeight: "50vh",
    overflow: "scroll",
  },
})) as typeof Box;

const transactionFilterSchema = z.object({
  minDate: z.string().optional(),
  maxDate: z.string().optional(),
  minAmount: z.number().optional(),
  maxAmount: z.number().optional(),
  categoryId: z.int().optional(),
  sourceId: z.int().optional(),
});
type TransactionFilterModel = SearchTransactionsRequestInput["filter"];

export default function Filters({
  setFilter,
}: {
  setFilter: (filter: TransactionFilterModel) => void;
}) {
  const { register, registerAC, handleSubmit } = useAppForm({
    schema: transactionFilterSchema,
    noHelperText: true,
  });

  const id = useId();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <PageSection title="Filters" noMargin collapsible={isMobile}>
      <FilterContainer
        component="form"
        id={id}
        onSubmit={(event) => void handleSubmit(setFilter)(event)}
      >
        <TextField {...register("minAmount")} />
        <TextField {...register("maxAmount")} />
        <Divider />
        <TextField {...register("minDate")} />
        <TextField {...register("maxDate")} />
        <Divider />

        <AppAutocomplete {...registerAC("categoryId")} provider={categoryAutocomplete} />
        <AppAutocomplete {...registerAC("sourceId")} provider={sourceAutocomplete} />
        <TextField label="Owner" />
        <TextField label="Batch" />

        {/* <AppAutocomplete {...registerAC("ownerId")} />
        <AppAutocomplete {...registerAC("batchId")} /> */}
      </FilterContainer>
      <Divider />
      <Box sx={{ display: "flex", mx: 2, my: 1, gap: 1 }}>
        <Box sx={{ flexGrow: 1 }} />
        <Button>Clear</Button>
        <Button variant="contained" type="submit" form={id}>
          Apply
        </Button>
      </Box>
    </PageSection>
  );
}
