import type { EntityDisplayProvider } from "@/lib/entityDisplayProviders";
import { Autocomplete, TextField } from "@mui/material";
import { useState } from "react";
import {
  Controller,
  useWatch,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

interface Entity {
  id: number;
}

interface ControlledAutocompleteProps<T extends Entity, TForm extends FieldValues> {
  name: FieldPath<TForm>;
  control: Control<TForm, unknown, unknown>;
  provider: EntityDisplayProvider<T>;
  label: string;
  error?: boolean | undefined;
  helperText?: string | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  multiple?: boolean | undefined;
}

export default function ControlledAutocomplete<T extends Entity, TForm extends FieldValues>({
  name,
  control,
  provider,
  label,
  error,
  helperText,
  disabled,
  required,
  multiple,
}: ControlledAutocompleteProps<T, TForm>) {
  const [hasBeenFocused, setHasBeenFocused] = useState(false);
  const value = useWatch({ control, name });
  const hasValue = Array.isArray(value) ? value.length > 0 : !!value;
  const { data, isLoading } = provider.useQuery({ enabled: hasBeenFocused || hasValue });

  const controllerProps = { name, control };
  const inputProps = { label, error, helperText, required };

  return (
    <Controller
      {...controllerProps}
      render={({ field: { onChange, value, ref, onBlur } }) => (
        <Autocomplete
          multiple={multiple}
          disableCloseOnSelect={multiple}
          disableClearable={multiple}
          onChange={(_, v) => {
            onChange(v);
          }}
          value={multiple ? (Array.isArray(value) ? value : []) : (value ?? null)}
          onBlur={onBlur}
          onOpen={() => {
            setHasBeenFocused(true);
          }}
          options={data ?? []}
          getOptionLabel={(option) => provider.display(option)}
          getOptionValue={(option) => option.id}
          loading={isLoading}
          disabled={(hasValue && isLoading) || disabled}
          renderInput={(params) => <TextField inputRef={ref} {...params} {...inputProps} />}
          slotProps={{
            chip: {
              size: "small",
              sx: { height: 22 },
            },
          }}
        />
      )}
    />
  );
}
