import { useQueryUsers, type User } from "@/lib/api/user";
import { Autocomplete } from "@mui/material";

export default function AppAutocomplete() {
  const { data } = useQueryUsers();

  <Autocomplete<User>
    options={data ?? []}
    value={data.find((x) => x.id === field.value) ?? null}
    getOptionLabel={(x) => [x.firstName, x.lastName].join(" ").trimEnd()}
    isOptionEqualToValue={(option, value) => option.id === value.id}
    onChange={(_, selectedOption) => {
      field.onChange(selectedOption?.id ?? null);
    }}
    onBlur={field.onBlur}
    loading={itemsQuery.isLoading}
    renderInput={(params) => (
      <TextField
        {...params}
        inputRef={field.ref}
        label="Item"
        error={!!fieldState.error}
        helperText={fieldState.error?.message}
      />
    )}
  />;
}
