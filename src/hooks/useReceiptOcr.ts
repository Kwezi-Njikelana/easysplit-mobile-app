import { useCallback, useState } from "react";
import { scanReceipt } from "../services/ocrService";
import { OcrReceiptDraft } from "../screens/receipt/ocrSchema";

type OcrStatus = "idle" | "processing" | "success" | "error";

interface UseReceiptOcrResult {
  status: OcrStatus;
  draft: OcrReceiptDraft | null;
  errorMessage: string | null;
  run: (imageBase64: string, mimeType: string) => Promise<OcrReceiptDraft | null>;
}

export function useReceiptOcr(): UseReceiptOcrResult {
  const [status, setStatus] = useState<OcrStatus>("idle");
  const [draft, setDraft] = useState<OcrReceiptDraft | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const run = useCallback(async (imageBase64: string, mimeType: string) => {
    setStatus("processing");
    setErrorMessage(null);
    try {
      const result = await scanReceipt(imageBase64, mimeType);
      setDraft(result);
      setStatus("success");
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Couldn't read that receipt automatically.";
      setErrorMessage(message);
      setStatus("error");
      return null;
    }
  }, []);

  return { status, draft, errorMessage, run };
}
