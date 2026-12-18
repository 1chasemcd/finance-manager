import type { AppQueryOptions } from "@/lib/api";
import { Autocomplete, TextField } from "@mui/material";
import type { UseQueryResult } from "@tanstack/react-query";
import { useState } from "react";
import {
  Controller,
  useWatch,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

interface Entity extends FieldValues {
  id: number;
}

export interface AppAutocompleteProvider<T extends Entity> {
  useQuery: (options: AppQueryOptions<T>) => UseQueryResult<T[]>;
  display: (ent: T) => string;
}

interface AppAutocompleteProps<
  T extends Entity,
  TFormInput extends FieldValues,
  TFormOutput extends FieldValues,
> {
  name: FieldPath<TFormInput>;
  control: Control<TFormInput, unknown, TFormOutput>;
  label: string;
  error?: boolean | undefined;
  helperText?: string | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  provider: AppAutocompleteProvider<T>;
}

export default function AppAutocomplete<
  T extends Entity,
  TFormInput extends FieldValues,
  TFormOutput extends FieldValues = TFormInput,
>({
  name,
  control,
  disabled,
  provider,
  ...inputProps
}: AppAutocompleteProps<T, TFormInput, TFormOutput>) {
  const [hasBeenFocused, setHasBeenFocused] = useState(false);
  const value = useWatch({
    control,
    name,
  });
  const hasValue = !!value;
  const { data, isLoading } = provider.useQuery({ enabled: hasBeenFocused || hasValue });

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value, ref, onBlur } }) => (
        <Autocomplete
          onChange={(_, v) => {
            onChange(v);
          }}
          value={value ?? null}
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
        />
      )}
    />
  );
}
