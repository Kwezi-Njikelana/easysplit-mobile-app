import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Trash2 } from "lucide-react-native";
import { Control } from "react-hook-form";
import { ReceiptField } from "./ReceiptField";
import { THEME } from "../../../utils/theme";
import { ManualReceiptInput } from "../receiptSchema";

interface ReceiptItemRowProps {
  control: Control<ManualReceiptInput>;
  index: number;
  onRemove: () => void;
  removeDisabled: boolean;
  fromReceipt?: { name?: boolean; quantity?: boolean; price?: boolean };
}

export function ReceiptItemRow({ control, index, onRemove, removeDisabled, fromReceipt }: ReceiptItemRowProps) {
  return (
    <View
      style={{
        backgroundColor: THEME.background.mutedCard,
        borderWidth: 1,
        borderColor: THEME.border.subtle,
        borderRadius: 18,
        padding: 14,
        marginBottom: 12,
      }}
    >
      <ReceiptField
        control={control}
        name={`items.${index}.name` as any}
        label={`Item ${index + 1}`}
        placeholder="e.g. Margherita Pizza"
        maxLength={80}
        fromReceipt={fromReceipt?.name}
      />
      <View className="flex-row gap-3">
        <View style={{ flex: 1 }}>
          <ReceiptField
            control={control}
            name={`items.${index}.quantity` as any}
            label="Qty"
            placeholder="1"
            numericMode="integer"
            maxLength={3}
            fromReceipt={fromReceipt?.quantity}
          />
        </View>
        <View style={{ flex: 2 }}>
          <ReceiptField
            control={control}
            name={`items.${index}.price` as any}
            label="Price (R)"
            placeholder="0.00"
            numericMode="decimal"
            maxLength={9}
            fromReceipt={fromReceipt?.price}
          />
        </View>
      </View>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onRemove}
        disabled={removeDisabled}
        className="flex-row items-center gap-1 self-end mt-1"
        style={{ opacity: removeDisabled ? 0.35 : 1 }}
      >
        <Trash2 size={14} color={THEME.accent.danger} strokeWidth={1.75} />
        <Text style={{ color: THEME.accent.danger, fontSize: 12, fontWeight: "600" }}>Remove</Text>
      </TouchableOpacity>
    </View>
  );
}
