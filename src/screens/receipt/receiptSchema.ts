import { z } from "zod";
import { isValid, isAfter, parseISO, startOfDay } from "date-fns";
import { sanitizeText } from "../../utils/sanitize";

const sanitizedString = (max: number, label: string) =>
  z.preprocess(
    (value) => (typeof value === "string" ? sanitizeText(value) : value),
    z
      .string()
      .min(1, `${label} is required`)
      .max(max, `Keep ${label.toLowerCase()} under ${max} characters`)
  );

const moneyField = (label: string, minValue: number) =>
  z.coerce
    .number()
    .refine((value) => !Number.isNaN(value), { message: `${label} must be a number` })
    .refine((value) => value >= minValue, {
      message: minValue > 0 ? `${label} must be greater than 0` : `${label} can't be negative`,
    })
    .refine((value) => value <= 999999, { message: `${label} is too large` });

const quantityField = z.coerce
  .number()
  .refine((value) => !Number.isNaN(value), { message: "Enter a valid quantity" })
  .refine((value) => Number.isInteger(value), { message: "Quantity must be a whole number" })
  .refine((value) => value >= 1, { message: "Quantity must be at least 1" })
  .refine((value) => value <= 999, { message: "Quantity looks too high" });

const dateField = z
  .preprocess(
    (value) => (typeof value === "string" ? value.trim() : value),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use format YYYY-MM-DD")
  )
  .refine((value) => isValid(parseISO(value)), { message: "Enter a valid date" })
  .refine((value) => !isAfter(startOfDay(parseISO(value)), startOfDay(new Date())), {
    message: "Date can't be in the future",
  });

export const receiptItemFormSchema = z.object({
  name: sanitizedString(80, "Item name"),
  quantity: quantityField,
  price: moneyField("Price", 0.01),
});

export const manualReceiptSchema = z.object({
  merchantName: sanitizedString(100, "Merchant name"),
  date: dateField,
  tax: moneyField("Tax", 0),
  tip: moneyField("Tip", 0),
  items: z
    .array(receiptItemFormSchema)
    .min(1, "Add at least one item")
    .max(50, "Split this into a smaller receipt"),
});

export type ManualReceiptInput = z.input<typeof manualReceiptSchema>;
export type ManualReceiptOutput = z.output<typeof manualReceiptSchema>;
