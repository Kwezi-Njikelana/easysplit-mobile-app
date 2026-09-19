import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { THEME } from "../../../utils/theme";

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  danger?: boolean;
  loading?: boolean;
  disabled?: boolean;
}

export function PrimaryButton({ label, onPress, danger, loading, disabled }: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      disabled={isDisabled}
      style={{ borderRadius: 16, marginTop: 8, overflow: "hidden", opacity: isDisabled ? 0.6 : 1 }}
    >
      {danger ? (
        <View style={{ alignItems: "center", backgroundColor: THEME.accent.danger, paddingVertical: 15 }}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>{label}</Text>
          )}
        </View>
      ) : (
        <LinearGradient
          colors={THEME.background.button}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ alignItems: "center", paddingVertical: 15 }}
        >
          {loading ? (
            <ActivityIndicator color={THEME.text.dark} />
          ) : (
            <Text style={{ color: THEME.text.dark, fontSize: 16, fontWeight: "700" }}>{label}</Text>
          )}
        </LinearGradient>
      )}
    </TouchableOpacity>
  );
}
