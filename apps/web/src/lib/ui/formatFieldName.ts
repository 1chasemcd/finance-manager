function camelCaseToWords(str: string): string {
  return str
    .replace(/([A-Z])/g, " $1")
    .trim()
    .replace(/^./, (char) => char.toUpperCase());
}

export function formatFieldName(name: string): string {
  return camelCaseToWords(name).replace(/\sId$/, "");
}
