import ControlledAutocomplete from "@/components/ControlledAutocomplete";
import ControlledDatePicker from "@/components/ControlledDatePicker";
import PageSection from "@/components/PageSection";
import type { SearchTransactionsRequestInput } from "@/lib/api/transaction";
import { useAppForm } from "@/lib/appForm";
import {
  batchDisplayProvider,
  budgetDisplayProvider,
  categoryDisplayProvider,
  sourceDisplayProvider,
} from "@/lib/entityDisplayProviders";
import { transactionFilterSchema } from "@/lib/schema/transaction";
import { theme } from "@/theme";
import { Box, Button, Divider, styled, TextField, useMediaQuery } from "@mui/material";
import { useId } from "react";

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

type TransactionFilterModel = SearchTransactionsRequestInput["filter"];

export default function Filters({
  setFilter,
}: {
  setFilter: (filter: TransactionFilterModel) => void;
}) {
  const { register, handleSubmit } = useAppForm({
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
        <ControlledDatePicker {...register("minDate")} />
        <ControlledDatePicker {...register("maxDate")} />
        <Divider />
        <ControlledAutocomplete {...register("categoryId")} provider={categoryDisplayProvider} />
        <ControlledAutocomplete {...register("sourceId")} provider={sourceDisplayProvider} />
        <ControlledAutocomplete {...register("batchId")} provider={batchDisplayProvider} />
        <ControlledAutocomplete {...register("budgetId")} provider={budgetDisplayProvider} />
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
