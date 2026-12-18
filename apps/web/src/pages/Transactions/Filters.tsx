import AppAutocomplete from "@/components/AppAutocomplete";
import PageSection from "@/components/PageSection";
import { useAppForm } from "@/lib/appForm";
import { categoryAutocomplete, sourceAutocomplete } from "@/lib/autocompletePoviders";
import { theme } from "@/theme";
import { searchTransactionsSchema } from "@finapp/schema";
import { Box, Divider, styled, TextField, useMediaQuery } from "@mui/material";

const FilterContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(2),
  flexDirection: "column",
})) as typeof Box;

const transactionFilterSchema = searchTransactionsSchema.shape.filter.unwrap();

export default function Filters() {
  const { register, registerAC } = useAppForm({
    schema: transactionFilterSchema,
    noHelperText: true,
  });

  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <PageSection title="Filters" collapsible={isMobile}>
      <FilterContainer component="form">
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
    </PageSection>
  );
}
