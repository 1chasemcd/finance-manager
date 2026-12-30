import { formDialogAction } from "@/lib/formDialog";
import { ConfirmationButton } from "../ConfirmationButton";

export const FormDialogDeleteAction = formDialogAction(() => {
  return <ConfirmationButton>Delete</ConfirmationButton>;
});
