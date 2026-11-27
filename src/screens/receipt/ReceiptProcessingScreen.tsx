import React, { useEffect, useRef, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { THEME } from "../../utils/theme";
import { RootStackParamList } from "../../navigation/types";
import { useReceiptOcr } from "../../hooks/useReceiptOcr";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type ProcessingRoute = RouteProp<RootStackParamList, "ReceiptProcessing">;

const STATUS_MESSAGES = ["Reading your receipt...", "Finding items and calculating your bill..."];

export default function ReceiptProcessingScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<ProcessingRoute>();
  const { groupId, imageUri, imageBase64, mimeType } = route.params;

  const { run } = useReceiptOcr();
  const [messageIndex, setMessageIndex] = useState(0);
  const hasStarted = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((current) => (current + 1) % STATUS_MESSAGES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    run(imageBase64, mimeType).then((draft) => {
      navigation.replace("EditReceipt", {
        groupId,
        imageUri,
        draft: draft ?? undefined,
      });
    });
  }, [run, imageBase64, mimeType, groupId, imageUri, navigation]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background.base }} edges={["bottom"]}>
      <LinearGradient
        colors={THEME.background.upper}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.9 }}
        style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}
      >
        <Image
          source={{ uri: imageUri }}
          contentFit="cover"
          style={{
            width: 160,
            height: 160,
            borderRadius: 24,
            marginBottom: 32,
            borderWidth: 1,
            borderColor: THEME.border.subtle,
          }}
        />
        <ActivityIndicator color={THEME.accent.cyan} size="large" />
        <Text
          style={{
            color: THEME.text.primary,
            fontSize: 17,
            fontWeight: "700",
            marginTop: 20,
            textAlign: "center",
          }}
        >
          {STATUS_MESSAGES[messageIndex]}
        </Text>
        <Text
          style={{
            color: THEME.text.secondary,
            fontSize: 13,
            marginTop: 8,
            textAlign: "center",
          }}
        >
          This usually only takes a few seconds
        </Text>
      </LinearGradient>
    </SafeAreaView>
  );
}
