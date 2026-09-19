import React from "react";
import { View, Text } from "react-native";
import { THEME } from "../../../utils/theme";

interface ReceiptSummaryProps {
  subtotal: number;
  tax: number;
  tip: number;
  total: number;
}

function SummaryRow({ label, value, emphasis }: { label: string; value: number; emphasis?: boolean }) {
  return (
    <View className="flex-row items-center justify-between" style={{ marginBottom: emphasis ? 0 : 8 }}>
      <Text
        style={{
          color: emphasis ? THEME.text.primary : THEME.text.secondary,
          fontSize: emphasis ? 17 : 14,
          fontWeight: emphasis ? "700" : "500",
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          color: emphasis ? THEME.accent.cyan : THEME.text.primary,
          fontSize: emphasis ? 19 : 14,
          fontWeight: emphasis ? "800" : "600",
        }}
      >
        R{value.toFixed(2)}
      </Text>
    </View>
  );
}

export function ReceiptSummary({ subtotal, tax, tip, total }: ReceiptSummaryProps) {
  return (
    <View
      style={{
        backgroundColor: THEME.background.mutedCard,
        borderWidth: 1,
        borderColor: THEME.border.subtle,
        borderRadius: 20,
        padding: 16,
        marginTop: 4,
        marginBottom: 20,
      }}
    >
      <SummaryRow label="Subtotal" value={subtotal} />
      <SummaryRow label="Tax" value={tax} />
      <SummaryRow label="Tip" value={tip} />
      <View style={{ height: 1, backgroundColor: THEME.border.subtle, marginVertical: 10 }} />
      <SummaryRow label="Total" value={total} emphasis />
    </View>
  );
}
