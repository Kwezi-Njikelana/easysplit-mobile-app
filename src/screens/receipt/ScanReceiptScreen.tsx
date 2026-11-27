import React, { useRef, useState } from "react";
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { ImagePlus, RefreshCw, Camera as CameraIcon } from "lucide-react-native";
import { THEME } from "../../utils/theme";
import { RootStackParamList } from "../../navigation/types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type ScanReceiptRoute = RouteProp<RootStackParamList, "ScanReceipt">;

export default function ScanReceiptScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<ScanReceiptRoute>();
  const groupId = route.params?.groupId;

  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();
  const [isCapturing, setIsCapturing] = useState(false);

  const goToManualEntry = () => {
    navigation.navigate("EditReceipt", { groupId });
  };

  const goToProcessing = (imageUri: string, imageBase64: string, mimeType: string) => {
    navigation.navigate("ReceiptProcessing", { groupId, imageUri, imageBase64, mimeType });
  };

  const handleCapture = async () => {
    if (!cameraRef.current || isCapturing) return;
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7, base64: true });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      if (photo?.uri && photo.base64) {
        goToProcessing(photo.uri, photo.base64, photo.format === "png" ? "image/png" : "image/jpeg");
      } else if (photo?.uri) {
        goToManualEntry();
      }
    } catch (error) {
      console.warn("Receipt capture failed:", error);
      Alert.alert("Couldn't capture photo", "Please try again.");
    } finally {
      setIsCapturing(false);
    }
  };

  const handlePickFromLibrary = async () => {
    const mediaPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!mediaPermission.granted) {
      Alert.alert("Photos access needed", "Allow photo library access to attach a receipt image.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      base64: true,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (asset?.uri && asset.base64) {
      goToProcessing(asset.uri, asset.base64, asset.mimeType ?? "image/jpeg");
    }
  };

  if (!permission) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: THEME.background.base, alignItems: "center", justifyContent: "center" }}
        edges={["bottom"]}
      >
        <ActivityIndicator color={THEME.accent.cyan} />
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background.base }} edges={["bottom"]}>
        <View className="flex-1 items-center justify-center px-8">
          <CameraIcon color={THEME.accent.cyan} size={40} strokeWidth={1.5} />
          <Text
            style={{ color: THEME.text.primary, fontSize: 18, fontWeight: "700", marginTop: 16, textAlign: "center" }}
          >
            Camera access needed
          </Text>
          <Text
            style={{
              color: THEME.text.secondary,
              fontSize: 14,
              marginTop: 8,
              textAlign: "center",
              lineHeight: 20,
            }}
          >
            EasySplit needs your camera to scan receipts. You can still attach a photo from your library or enter
            details manually.
          </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={requestPermission}
            style={{
              backgroundColor: THEME.accent.cyan,
              borderRadius: 16,
              paddingHorizontal: 24,
              paddingVertical: 13,
              marginTop: 24,
            }}
          >
            <Text style={{ color: THEME.text.dark, fontWeight: "700" }}>Allow Camera Access</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} onPress={handlePickFromLibrary} style={{ marginTop: 14 }}>
            <Text style={{ color: THEME.text.secondary, fontSize: 14 }}>Choose from library instead</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} onPress={goToManualEntry} style={{ marginTop: 14 }}>
            <Text style={{ color: THEME.accent.cyan, fontSize: 14, fontWeight: "600" }}>Enter details manually</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background.base }} edges={["bottom"]}>
      <View style={{ flex: 1 }}>
        <CameraView ref={cameraRef} style={{ flex: 1 }} facing={facing} />

        <View
          className="flex-row items-center justify-between px-8"
          style={{ position: "absolute", bottom: 28, left: 0, right: 0 }}
        >
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handlePickFromLibrary}
            className="items-center justify-center"
            style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(0,0,0,0.45)" }}
          >
            <ImagePlus color="#fff" size={22} strokeWidth={1.75} />
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.8} onPress={handleCapture} disabled={isCapturing}>
            <View
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                borderWidth: 4,
                borderColor: "#fff",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isCapturing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: THEME.accent.cyan }} />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setFacing((current) => (current === "back" ? "front" : "back"))}
            className="items-center justify-center"
            style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(0,0,0,0.45)" }}
          >
            <RefreshCw color="#fff" size={20} strokeWidth={1.75} />
          </TouchableOpacity>
        </View>

        <View style={{ position: "absolute", top: 16, left: 0, right: 0, alignItems: "center" }}>
          <Text
            style={{
              color: "rgba(255,255,255,0.85)",
              fontSize: 13,
              fontWeight: "600",
              backgroundColor: "rgba(0,0,0,0.35)",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 12,
            }}
          >
            Fit the whole receipt in frame
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
