import AppAutocomplete from "@/components/AppAutocomplete";
import AppPaper from "@/components/AppPaper";
import { useAppForm } from "@/lib/appForm";
import { categoryAutocomplete, sourceAutocomplete } from "@/lib/autocompletePoviders";
import { searchTransactionsSchema } from "@finapp/schema";
import { Box, styled, TextField } from "@mui/material";

const VerticalBox = styled(Box)(({ theme }) => ({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  gap: theme.spacing(2),
}));

const FilterContainer = styled(AppPaper)(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(2),
  flexDirection: "row",
  padding: theme.spacing(2),
}));

const transactionFilterSchema = searchTransactionsSchema.shape.filter.unwrap();

export default function Filters() {
  const { register, registerAC } = useAppForm({
    schema: transactionFilterSchema,
    noHelperText: true,
  });

  return (
    <FilterContainer component="form">
      <VerticalBox>
        <TextField {...register("minAmount")} />
        <TextField {...register("maxAmount")} />
      </VerticalBox>
      <VerticalBox>
        <TextField {...register("minDate")} />
        <TextField {...register("maxDate")} />
      </VerticalBox>
      <VerticalBox>
        <AppAutocomplete {...registerAC("categoryId")} provider={categoryAutocomplete} />
        <AppAutocomplete {...registerAC("sourceId")} provider={sourceAutocomplete} />
      </VerticalBox>
      <VerticalBox>
        <TextField label="Owner" />
        <TextField label="Batch" />

        {/* <AppAutocomplete {...registerAC("ownerId")} />
        <AppAutocomplete {...registerAC("batchId")} /> */}
      </VerticalBox>
    </FilterContainer>
  );
}
