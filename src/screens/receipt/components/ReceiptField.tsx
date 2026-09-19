import React from "react";
import { View, Text, TextInput, TextInputProps } from "react-native";
import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";
import { THEME } from "../../../utils/theme";
import { sanitizeNumericInput } from "../../../utils/sanitize";

interface ReceiptFieldProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  placeholder?: string;
  keyboardType?: TextInputProps["keyboardType"];
  maxLength?: number;
  numericMode?: "decimal" | "integer";
}

export function ReceiptField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  keyboardType = "default",
  maxLength,
  numericMode,
}: ReceiptFieldProps<TFieldValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <View style={{ marginBottom: 14 }}>
          <Text style={{ color: THEME.text.secondary, fontSize: 13, marginBottom: 7 }}>
            {label}
          </Text>
          <TextInput
            value={value ?? ""}
            onChangeText={(text) => {
              const nextValue = numericMode
                ? sanitizeNumericInput(text, { allowDecimal: numericMode === "decimal" })
                : text;
              onChange(nextValue);
            }}
            onBlur={onBlur}
            placeholder={placeholder}
            placeholderTextColor={THEME.text.muted}
            keyboardType={
              numericMode === "decimal" ? "decimal-pad" : numericMode === "integer" ? "number-pad" : keyboardType
            }
            maxLength={maxLength}
            autoCapitalize={numericMode ? "none" : "sentences"}
            style={{
              backgroundColor: THEME.background.mutedCard,
              borderWidth: 1,
              borderColor: error ? THEME.accent.danger : THEME.border.subtle,
              borderRadius: 16,
              color: THEME.text.primary,
              fontSize: 15,
              paddingHorizontal: 14,
              paddingVertical: 13,
            }}
          />
          {error?.message ? (
            <Text style={{ color: THEME.accent.danger, fontSize: 12, marginTop: 6 }}>
              {error.message}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}
