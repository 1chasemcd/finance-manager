import ControlledSelect from "@/components/formfields/ControlledSelect";
import { useAppForm } from "@/lib/form";
import { MD } from "@/lib/ManagedDialog";
import { categoryTypeOptions, writeCategorySchema } from "@/lib/schema/category";
import { TextField } from "@mui/material";

export const [CategoryForm, openCategoryForm] = MD.dialog(() => {
  const { register } = useAppForm({ schema: writeCategorySchema });
  return (
    <>
      <MD.Title value="Category" />
      <TextField {...register("name")} fullWidth />
      <ControlledSelect {...register("type")} options={categoryTypeOptions} fullWidth />
      <MD.Actions>
        <span>TEST</span>
      </MD.Actions>
    </>
  );
});
