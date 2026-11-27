import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "../supabase-client";
import { OcrReceiptDraft, parseOcrFunctionResponse } from "../screens/receipt/ocrSchema";

export class ReceiptOcrError extends Error {}

const GENERIC_ERROR = "Couldn't read that receipt automatically.";

// The edge function returns { success: false, error } with a non-2xx status on failure.
// supabase-js surfaces that as a FunctionsHttpError whose `context` is the raw Response,
// so read the body to keep the server's user-facing message (e.g. "busy, try again").
async function messageFromInvokeError(error: unknown): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = await error.context.json();
      const parsed = parseOcrFunctionResponse(body);
      if (!parsed.success) return parsed.error;
    } catch {
      // Body wasn't JSON; fall through to the generic message.
    }
  }
  return GENERIC_ERROR;
}

export async function scanReceipt(imageBase64: string, mimeType: string): Promise<OcrReceiptDraft> {
  const { data, error } = await supabase.functions.invoke("scan-receipt", {
    body: { imageBase64, mimeType },
  });

  if (error) {
    throw new ReceiptOcrError(await messageFromInvokeError(error));
  }

  const result = parseOcrFunctionResponse(data);
  if (!result.success) {
    throw new ReceiptOcrError(result.error);
  }

  return result.data;
}
