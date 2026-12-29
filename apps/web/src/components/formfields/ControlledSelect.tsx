import { formatFieldName } from "@/lib/ui/formatFieldName";
import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  type SxProps,
  type Theme,
} from "@mui/material";
import { useId, useMemo } from "react";
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
  type Path,
  type PathValue,
} from "react-hook-form";

interface ControlledSelect<TForm extends FieldValues> {
  name: FieldPath<TForm>;
  control: Control<TForm, unknown, unknown>;
  options: Readonly<Record<string | number, string>> | readonly string[];
  label?: string | undefined;
  helperText?: string | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  fullWidth?: boolean | undefined;
  sx?: SxProps<Theme> | undefined;
}

export default function ControlledSelect<TForm extends FieldValues>({
  name,
  control,
  options,
  label,
  helperText,
  required,
  disabled,
  fullWidth,
  sx,
}: ControlledSelect<TForm>) {
  const optionEntries = useMemo(
    () =>
      Array.isArray(options)
        ? options.map((o: string) => [o, formatFieldName(o)])
        : Object.entries(options),
    [options],
  );
  const labelId = useId();
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={"" as PathValue<TForm, Path<TForm>>}
      render={({ field, fieldState }) => (
        <FormControl
          error={!!fieldState.error}
          disabled={disabled}
          required={required}
          fullWidth={fullWidth}
          sx={sx}
        >
          {label && <InputLabel id={labelId}>{label}</InputLabel>}
          <Select
            labelId={labelId}
            label={label}
            value={field.value}
            onChange={(event) => {
              field.onChange(event.target.value);
            }}
            inputProps={{ "aria-label": label ?? name }}
          >
            {optionEntries.map(([optionValue, optionLabel]) => (
              <MenuItem value={optionValue}>{optionLabel}</MenuItem>
            ))}
          </Select>

          <FormHelperText>{helperText}</FormHelperText>
        </FormControl>
      )}
    />
  );
}
