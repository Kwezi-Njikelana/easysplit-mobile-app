const CONTROL_CHARS_PATTERN = "[\\u0000-\\u001F\\u007F]";
const CONTROL_CHARS = new RegExp(CONTROL_CHARS_PATTERN, "g");

export function sanitizeText(value: string): string {
  return value.replace(CONTROL_CHARS, "").trim();
}

export function sanitizeNumericInput(
  text: string,
  { allowDecimal = true }: { allowDecimal?: boolean } = {}
): string {
  if (!allowDecimal) {
    return text.replace(/[^0-9]/g, "");
  }
  const cleaned = text.replace(/[^0-9.]/g, "");
  const [whole, ...rest] = cleaned.split(".");
  return rest.length > 0 ? `${whole}.${rest.join("")}` : whole;
}
