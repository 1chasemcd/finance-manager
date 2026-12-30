export default function formDialogTitle(base: string, meta: { isEdit?: true; isAdd?: true }) {
  const prefix = meta.isAdd ? "Add " : meta.isEdit ? "Edit " : "";
  return `${prefix}${base}`;
}
