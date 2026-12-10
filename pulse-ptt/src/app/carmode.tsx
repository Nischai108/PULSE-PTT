import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { radioEngine } from "../services/TransportManager";
import { SignalColors, Themes } from "../theme/tokens";

export default function CarEyesFreeScreen() {
  useKeepAwake();
  const { channel = "849210" } = useLocalSearchParams<{ channel?: string }>();
  const theme = Themes.tacticalDark;
  const [transmitting, setTransmitting] = useState(false);

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setTransmitting(true);
    radioEngine.startTransmit();
  };

  const handlePressOut = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTransmitting(false);
    radioEngine.stopTransmit();
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bgCanvas }]}>
      {/* Top Status Banner */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: SignalColors.meshCyan }]}>
            10 / 12 • EYES-FREE GLOVE MODE
          </Text>
          <Text style={[styles.channelBig, { color: theme.textPrimary }]}>
            CH {channel.slice(0, 3)}-{channel.slice(3)}
          </Text>
        </View>
        <Pressable
          onPress={() => router.back()}
          style={[styles.exitBtn, { borderColor: theme.borderStrong }]}
        >
          <Ionicons
            name="contract-outline"
            size={20}
            color={theme.textPrimary}
          />
          <Text style={[styles.exitText, { color: theme.textPrimary }]}>
            EXIT
          </Text>
        </Pressable>
      </View>

      {/* Massive Full-Thumb PTT Slab */}
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.giantSlab,
          {
            backgroundColor: transmitting
              ? SignalColors.transmitOrange
              : theme.bgSurface,
            borderColor: transmitting ? "#FFFFFF" : SignalColors.meshCyan,
          },
        ]}
      >
        <Ionicons
          name="mic"
          size={76}
          color={transmitting ? "#0B0C0E" : SignalColors.meshCyan}
        />
        <Text
          style={[
            styles.slabTitle,
            { color: transmitting ? "#0B0C0E" : theme.textPrimary },
          ]}
        >
          {transmitting ? "TRANSMITTING LIVE" : "HOLD ANYWHERE TO TALK"}
        </Text>
        <Text
          style={[
            styles.slabSub,
            { color: transmitting ? "#0B0C0E" : theme.textSecondary },
          ]}
        >
          NO-LOOK TOUCH TARGET • SCREEN LOCKED AWAKE
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 18, gap: 18 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  eyebrow: { fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  channelBig: { fontSize: 32, fontWeight: "900", letterSpacing: 1.5 },
  exitBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  exitText: { fontSize: 13, fontWeight: "800" },
  giantSlab: {
    flex: 1,
    borderWidth: 3,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  slabTitle: {
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 1.2,
  },
  slabSub: {
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 1,
  },
});
