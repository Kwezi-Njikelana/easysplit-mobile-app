import React, { useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { format } from "date-fns";
import { Plus, ImageIcon } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { THEME } from "../../utils/theme";
import { RootStackParamList } from "../../navigation/types";
import { useAuthStore } from "../../store/authStore";
import { useReceiptStore } from "../../store/receiptStore";
import { Receipt, ReceiptItem } from "../../types";
import { generateId } from "../../utils/id";
import { manualReceiptSchema, ManualReceiptInput, ManualReceiptOutput } from "./receiptSchema";
import { draftToFormDefaults } from "./ocrSchema";
import { ReceiptField } from "./components/ReceiptField";
import { ReceiptItemRow } from "./components/ReceiptItemRow";
import { ReceiptSummary } from "./components/ReceiptSummary";
import { PrimaryButton } from "./components/PrimaryButton";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type EditReceiptRoute = RouteProp<RootStackParamList, "EditReceipt">;

function parseAmount(value: unknown): number {
  const parsed = parseFloat(typeof value === "string" ? value : String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseWholeNumber(value: unknown): number {
  const parsed = parseInt(typeof value === "string" ? value : String(value ?? ""), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function EditReceiptScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<EditReceiptRoute>();
  const { groupId, imageUri, draft } = route.params ?? {};

  const { user } = useAuthStore();
  const { addReceipt, setCurrentReceipt } = useReceiptStore();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ManualReceiptInput, any, ManualReceiptOutput>({
    resolver: zodResolver(manualReceiptSchema),
    defaultValues: draft
      ? draftToFormDefaults(draft)
      : {
          merchantName: "",
          date: format(new Date(), "yyyy-MM-dd"),
          tax: "0",
          tip: "0",
          items: [{ name: "", quantity: "1", price: "" }],
        },
  });

  const merchantFromReceipt = Boolean(draft?.merchantName);
  const dateFromReceipt = Boolean(draft?.date);
  const taxFromReceipt = draft?.tax != null;
  const tipFromReceipt = draft?.tip != null;
  const itemFromReceiptFlags = (draft?.items ?? []).map((item) => ({
    name: item.name != null,
    quantity: item.quantity != null,
    price: item.price != null,
  }));

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const watchedItems = watch("items");
  const watchedTax = watch("tax");
  const watchedTip = watch("tip");

  const { subtotal, tax, tip, total } = useMemo(() => {
    const computedSubtotal = (watchedItems ?? []).reduce((sum, item) => {
      return sum + parseAmount(item?.price) * parseWholeNumber(item?.quantity);
    }, 0);
    const computedTax = parseAmount(watchedTax);
    const computedTip = parseAmount(watchedTip);
    return {
      subtotal: computedSubtotal,
      tax: computedTax,
      tip: computedTip,
      total: computedSubtotal + computedTax + computedTip,
    };
  }, [watchedItems, watchedTax, watchedTip]);

  const itemsError = (errors.items as { root?: { message?: string }; message?: string } | undefined)?.root
    ?.message ?? (errors.items as { message?: string } | undefined)?.message;

  const onSave = (values: ManualReceiptOutput) => {
    if (!user) {
      Alert.alert("Sign in required", "Please sign in again to save this receipt.");
      return;
    }

    const receiptId = generateId();
    const items: ReceiptItem[] = values.items.map((item) => ({
      id: generateId(),
      receiptId,
      name: item.name,
      price: item.price,
      totalPrice: Number((item.price * item.quantity).toFixed(2)),
      quantity: item.quantity,
      assignedTo: [],
    }));

    const computedSubtotal = Number(items.reduce((sum, item) => sum + item.totalPrice, 0).toFixed(2));
    const computedTotal = Number((computedSubtotal + values.tax + values.tip).toFixed(2));

    const receipt: Receipt = {
      id: receiptId,
      groupId: groupId ?? "",
      uploadedBy: user.id,
      merchantName: values.merchantName,
      date: values.date,
      subtotal: computedSubtotal,
      tax: values.tax,
      tip: values.tip,
      total: computedTotal,
      items,
      imageUrl: imageUri,
    };

    addReceipt(receipt);
    setCurrentReceipt(receipt);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    navigation.navigate("AssignItems", { receiptId });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background.base }} edges={["bottom"]}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <LinearGradient
          colors={THEME.background.upper}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.9 }}
          style={{ flex: 1 }}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 48 }}
            keyboardShouldPersistTaps="handled"
          >
            <LinearGradient
              colors={THEME.background.lower}
              style={{
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                paddingHorizontal: 20,
                paddingTop: 24,
                minHeight: 520,
              }}
            >
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  contentFit="cover"
                  style={{ width: "100%", height: 180, borderRadius: 20, marginBottom: 20 }}
                />
              ) : (
                <View
                  className="items-center justify-center"
                  style={{
                    width: "100%",
                    height: 100,
                    borderRadius: 20,
                    marginBottom: 20,
                    backgroundColor: THEME.background.mutedCard,
                    borderWidth: 1,
                    borderColor: THEME.border.subtle,
                  }}
                >
                  <ImageIcon color={THEME.text.muted} size={22} strokeWidth={1.5} />
                  <Text style={{ color: THEME.text.muted, fontSize: 12, marginTop: 6 }}>
                    No receipt photo attached
                  </Text>
                </View>
              )}

              {draft?.confidence === "low" ? (
                <View
                  style={{
                    backgroundColor: "rgba(255,64,133,0.12)",
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: "rgba(255,64,133,0.3)",
                    padding: 12,
                    marginBottom: 16,
                  }}
                >
                  <Text style={{ color: THEME.accent.danger, fontSize: 13, fontWeight: "600" }}>
                    This photo was hard to read — please double-check the details below.
                  </Text>
                </View>
              ) : null}

              {imageUri && !draft ? (
                <View
                  style={{
                    backgroundColor: THEME.background.mutedCard,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: THEME.border.subtle,
                    padding: 12,
                    marginBottom: 16,
                  }}
                >
                  <Text style={{ color: THEME.text.secondary, fontSize: 13 }}>
                    We couldn't read this automatically — please fill in the details below.
                  </Text>
                </View>
              ) : null}

              <Text
                className="text-xs font-semibold uppercase tracking-widest mb-2"
                style={{ color: THEME.text.muted }}
              >
                Details
              </Text>
              <ReceiptField
                control={control}
                name="merchantName"
                label="Merchant"
                placeholder="e.g. Woolworths"
                maxLength={100}
                fromReceipt={merchantFromReceipt}
              />
              <ReceiptField
                control={control}
                name="date"
                label="Date"
                placeholder="YYYY-MM-DD"
                maxLength={10}
                fromReceipt={dateFromReceipt}
              />

              <View className="flex-row items-center justify-between mt-5 mb-2">
                <Text
                  className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: THEME.text.muted }}
                >
                  Items
                </Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => append({ name: "", quantity: "1", price: "" })}
                  className="flex-row items-center gap-1"
                >
                  <Plus size={14} color={THEME.accent.cyan} strokeWidth={2} />
                  <Text style={{ color: THEME.accent.cyan, fontSize: 13, fontWeight: "700" }}>Add item</Text>
                </TouchableOpacity>
              </View>
              {itemsError ? (
                <Text style={{ color: THEME.accent.danger, fontSize: 12, marginBottom: 8 }}>{itemsError}</Text>
              ) : null}

              {fields.map((field, index) => (
                <ReceiptItemRow
                  key={field.id}
                  control={control}
                  index={index}
                  onRemove={() => remove(index)}
                  removeDisabled={fields.length <= 1}
                  fromReceipt={itemFromReceiptFlags[index]}
                />
              ))}

              <Text
                className="text-xs font-semibold uppercase tracking-widest mb-2 mt-3"
                style={{ color: THEME.text.muted }}
              >
                Extras
              </Text>
              <View className="flex-row gap-3">
                <View style={{ flex: 1 }}>
                  <ReceiptField
                    control={control}
                    name="tax"
                    label="Tax (R)"
                    placeholder="0.00"
                    numericMode="decimal"
                    maxLength={9}
                    fromReceipt={taxFromReceipt}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <ReceiptField
                    control={control}
                    name="tip"
                    label="Tip (R)"
                    placeholder="0.00"
                    numericMode="decimal"
                    maxLength={9}
                    fromReceipt={tipFromReceipt}
                  />
                </View>
              </View>

              <ReceiptSummary subtotal={subtotal} tax={tax} tip={tip} total={total} />

              <PrimaryButton label="Save & Continue" onPress={handleSubmit(onSave)} loading={isSubmitting} />
            </LinearGradient>
          </ScrollView>
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
