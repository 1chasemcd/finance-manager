import { DatePicker } from "@mui/x-date-pickers";
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
  type Path,
  type PathValue,
} from "react-hook-form";

interface ControlledDatePickerProps<TForm extends FieldValues> {
  name: FieldPath<TForm>;
  control: Control<TForm, unknown, unknown>;
  label: string;
  error?: boolean;
  helperText?: string | undefined;
  disabled?: boolean;
  required?: boolean;
}

export default function ControlledDatePicker<TForm extends FieldValues>({
  name,
  control,
  label,
  error,
  helperText,
  disabled,
  required,
}: ControlledDatePickerProps<TForm>) {
  const controllerProps = { name, control };
  const inputProps = { error: error ?? false, helperText, required };

  return (
    <Controller
      {...controllerProps}
      defaultValue={null as PathValue<TForm, Path<TForm>>}
      render={({ field }) => (
        <DatePicker
          label={label}
          value={field.value}
          onChange={field.onChange}
          inputRef={field.ref}
          disabled={disabled ?? false}
          slotProps={{
            textField: {
              onBlur: field.onBlur,
              ...inputProps,
            },
          }}
        />
      )}
    />
  );
}
