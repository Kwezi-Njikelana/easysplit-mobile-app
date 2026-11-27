import { z } from "zod";
import { format } from "date-fns";

const ocrReceiptItemSchema = z.object({
  name: z.string().nullable().optional(),
  quantity: z.number().nullable().optional(),
  price: z.number().nullable().optional(),
});

export const ocrReceiptDraftSchema = z.object({
  merchantName: z.string().nullable().optional(),
  merchantLocation: z.string().nullable().optional(),
  date: z.string().nullable().optional(),
  currency: z.string().nullable().optional(),
  items: z.array(ocrReceiptItemSchema).nullable().optional(),
  subtotal: z.number().nullable().optional(),
  tax: z.number().nullable().optional(),
  tip: z.number().nullable().optional(),
  discount: z.number().nullable().optional(),
  serviceCharge: z.number().nullable().optional(),
  total: z.number().nullable().optional(),
  confidence: z.enum(["high", "low"]).nullable().optional(),
});

export type OcrReceiptDraft = z.infer<typeof ocrReceiptDraftSchema>;

const ocrFunctionResponseSchema = z.discriminatedUnion("success", [
  z.object({ success: z.literal(true), data: ocrReceiptDraftSchema }),
  z.object({ success: z.literal(false), error: z.string() }),
]);

export type OcrFunctionResponse = z.infer<typeof ocrFunctionResponseSchema>;

export function parseOcrFunctionResponse(payload: unknown): OcrFunctionResponse {
  const parsed = ocrFunctionResponseSchema.safeParse(payload);
  if (!parsed.success) {
    return { success: false, error: "Couldn't read that receipt automatically." };
  }
  return parsed.data;
}

function toFormString(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value) ? String(value) : "";
}

export interface ManualReceiptFormDefaults {
  merchantName: string;
  date: string;
  tax: string;
  tip: string;
  items: { name: string; quantity: string; price: string }[];
}

type OcrReceiptItem = NonNullable<OcrReceiptDraft["items"]>[number];

// The edge function returns each item's LINE TOTAL, but the form stores a UNIT price
// (subtotal = price × quantity). Split the line total back into a unit price when it
// divides evenly into cents; otherwise (e.g. 3 for R10, or 0.75 kg) keep the line as
// quantity 1 at the line total so the receipt's total is preserved exactly.
function itemToFormRow(item: OcrReceiptItem) {
  const name = item.name ?? "";
  const lineTotal = item.price;
  const quantity = item.quantity;

  if (typeof lineTotal !== "number" || !Number.isFinite(lineTotal)) {
    const wholeQuantity = typeof quantity === "number" && Number.isInteger(quantity) && quantity >= 1;
    return { name, quantity: wholeQuantity ? String(quantity) : "1", price: "" };
  }

  if (typeof quantity === "number" && Number.isInteger(quantity) && quantity > 1) {
    const cents = Math.round(lineTotal * 100);
    if (cents % quantity === 0) {
      return { name, quantity: String(quantity), price: toFormString(cents / quantity / 100) };
    }
  }

  return { name, quantity: "1", price: toFormString(lineTotal) };
}

export function draftToFormDefaults(draft: OcrReceiptDraft): ManualReceiptFormDefaults {
  const items = draft.items?.length
    ? draft.items.map(itemToFormRow)
    : [{ name: "", quantity: "1", price: "" }];

  return {
    merchantName: draft.merchantName ?? "",
    date: draft.date || format(new Date(), "yyyy-MM-dd"),
    tax: toFormString(draft.tax) || "0",
    tip: toFormString(draft.tip) || "0",
    items,
  };
}
