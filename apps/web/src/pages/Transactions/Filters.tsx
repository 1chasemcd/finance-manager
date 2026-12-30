import ControlledAutocomplete from "@/components/ControlledAutocomplete";
import ControlledDatePicker from "@/components/ControlledDatePicker";
import PageSection from "@/components/PageSection";
import type { SearchTransactionsRequestInput } from "@/lib/api/transaction";
import { useAppForm } from "@/lib/form/useAppForm";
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
  flexDirection: "column",
  flex: 1,
  minHeight: 0,
  width: 300,
  [theme.breakpoints.down("sm")]: {
    width: "auto",
    maxHeight: "50vh",
  },
}));

const FieldContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  overflowY: "auto",
  overflowX: "hidden",
  gap: theme.spacing(2),
  flexDirection: "column",
  flex: 1,
  minHeight: 0,
  padding: theme.spacing(2),
})) as typeof Box;

type TransactionFilterModel = SearchTransactionsRequestInput["filter"];

export default function Filters({
  setFilter,
}: {
  setFilter: (filter: TransactionFilterModel) => void;
}) {
  const { register, handleSubmit, reset } = useAppForm({
    schema: transactionFilterSchema,
    noHelperText: true,
  });

  const id = useId();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <PageSection title="Filters" noMargin collapsible={isMobile}>
      <FilterContainer>
        <FieldContainer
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
          <ControlledAutocomplete
            {...register("categoryIds")}
            label="Categories"
            provider={categoryDisplayProvider}
            multiple
          />
          <ControlledAutocomplete
            {...register("sourceIds")}
            label="Sources"
            provider={sourceDisplayProvider}
            multiple
          />
          <ControlledAutocomplete
            {...register("batchIds")}
            label="Batches"
            provider={batchDisplayProvider}
            multiple
          />
          <ControlledAutocomplete
            {...register("budgetIds")}
            label="Budgets"
            provider={budgetDisplayProvider}
            multiple
          />
        </FieldContainer>
        <Divider />
        <Box sx={{ display: "flex", mx: 2, my: 1, gap: 1, flexShrink: 0 }}>
          <Box sx={{ flexGrow: 1 }} />
          <Button
            onClick={() => {
              reset();
              setFilter({});
            }}
          >
            Clear
          </Button>
          <Button variant="contained" type="submit" form={id}>
            Apply
          </Button>
        </Box>
      </FilterContainer>
    </PageSection>
  );
}
