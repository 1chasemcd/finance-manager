import { AppFormDialog } from "@/components/AppFormDialog/AppFormDialog";
import type { AppFormDialogControls } from "@/components/AppFormDialog/useAppFormDialogControls";
import { useAppForm } from "@/lib/appForm";
import { writeFileFormatSchema, type WriteFileFormatRequest } from "@finapp/schema";
import {
  Box,
  FormControl,
  FormHelperText,
  MenuItem,
  Select,
  styled,
  TextField,
} from "@mui/material";
import { Controller, type Control } from "react-hook-form";

function AmountSignSelect({
  control,
}: {
  control: Control<WriteFileFormatRequest, unknown, WriteFileFormatRequest>;
}) {
  return (
    <Controller
      name="positiveIsSpending"
      control={control}
      render={({ field, fieldState }) => (
        <FormControl error={!!fieldState.error} fullWidth>
          <Select
            {...field}
            value={String(field.value)}
            onChange={(event) => {
              field.onChange(event.target.value === "true");
            }}
            inputProps={{ "aria-label": "Positive value mapping" }}
          >
            <MenuItem value="true">Positive amounts are expenses</MenuItem>
            <MenuItem value="false">Negative amounts are expenses</MenuItem>
          </Select>

          <FormHelperText>{fieldState.error?.message ?? " "}</FormHelperText>
        </FormControl>
      )}
    />
  );
}

const HorizontalFieldBox = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "row",
  gap: 16,
  width: "100%",

  [theme.breakpoints.down("sm")]: {
    flexDirection: "column",
    gap: 0,
  },
}));

const IndexField = styled(TextField)({ flexShrink: 0 });

const FormDivider = styled(Box)(({ theme }) => ({
  width: "100%",
  borderTop: 1,
  borderTopStyle: "solid",
  borderColor: theme.palette.divider,
  height: 24,
}));

export default function FileFormatForm({
  controls,
}: {
  controls: AppFormDialogControls<WriteFileFormatRequest>;
}) {
  const form = useAppForm({
    schema: writeFileFormatSchema,
  });
  const { register, control } = form;

  return (
    <AppFormDialog title="File Format" form={form} controls={controls}>
      <TextField {...register("name")} fullWidth />
      <FormDivider />
      <TextField {...register("skipRows")} />
      <FormDivider />
      <HorizontalFieldBox>
        <IndexField {...register("amountIndex")} />
        <AmountSignSelect control={control} />
      </HorizontalFieldBox>
      <HorizontalFieldBox>
        <IndexField {...register("dateIndex")} />
        <TextField {...register("dateFormat")} fullWidth />
      </HorizontalFieldBox>
      <IndexField
        {...register("summaryIndex")}
        sx={{
          width: { xs: "100%", sm: "auto" },
        }}
      />
    </AppFormDialog>
  );
}
