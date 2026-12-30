import { AppFormDialog } from "@/components/AppFormDialog";
import type { AppFormDialogControls } from "@/lib/useAppFormDialogControls";
import { useAppForm } from "@/lib/form/useAppForm";
import { Box, styled, TextField } from "@mui/material";
import { writeFileFormatSchema } from "@/lib/schema/source";
import ControlledSelect from "@/components/formfields/ControlledSelect";

const selectOptions = {
  true: "Positive amounts are expenses",
  false: "Negative amounts are expenses",
};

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

const VerticalFieldBox = styled(Box)({
  display: "flex",
  flexDirection: "column",
});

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
  controls: AppFormDialogControls<typeof writeFileFormatSchema>;
}) {
  const form = useAppForm({
    schema: writeFileFormatSchema,
    defaultValues: { positiveIsSpending: "true", skipRows: 0 },
  });

  const { register } = form;

  return (
    <AppFormDialog title="File Format" form={form} controls={controls}>
      <TextField {...register("name")} fullWidth />
      <FormDivider />
      <TextField {...register("skipRows")} />
      <FormDivider />
      <HorizontalFieldBox>
        <VerticalFieldBox>
          <IndexField {...register("amountIndex")} />
          <IndexField {...register("dateIndex")} />
          <IndexField {...register("summaryIndex")} />
        </VerticalFieldBox>
        <VerticalFieldBox sx={{ flexGrow: 1 }}>
          <ControlledSelect {...register("positiveIsSpending")} options={selectOptions} label="" />
          <TextField {...register("dateFormat")} fullWidth />
        </VerticalFieldBox>
      </HorizontalFieldBox>
    </AppFormDialog>
  );
}
