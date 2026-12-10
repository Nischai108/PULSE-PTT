import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Line, Rect } from "react-native-svg";
import { SignalColors, Themes } from "../theme/tokens";

export default function PairingScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const theme = Themes.tacticalDark;

  const [myCode, setMyCode] = useState("849210");
  const [partnerCode, setPartnerCode] = useState("");
  const [statusNote, setStatusNote] = useState(
    "Scanning for nearby PULSE devices...",
  );

  const regenerateCode = () => {
    Haptics.selectionAsync();
    const random = Math.floor(100000 + Math.random() * 900000).toString();
    setMyCode(random);
  };

  const launchDeck = (codeToUse: string, transportLabel: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({
      pathname: "/deck" as any,
      params: {
        channel: codeToUse,
        transport: transportLabel,
      },
    });
  };

  const formattedMyCode = `${myCode.slice(0, 3)} - ${myCode.slice(3)}`;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={20} color={theme.textPrimary} />
            <Text style={styles.brandText}>PULSE PTT</Text>
          </Pressable>
          <View style={[styles.pagePill, { borderColor: theme.borderSubtle }]}>
            <Text style={[styles.pagePillText, { color: theme.textSecondary }]}>
              02 / 12
            </Text>
          </View>
        </View>

        <View>
          <Text style={[styles.eyebrow, { color: SignalColors.meshCyan }]}>
            {mode === "GLOBAL_5G"
              ? "GLOBAL INTERNET LINK"
              : "INSTANT OFFLINE PAIRING"}
          </Text>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Pair Another Phone
          </Text>
        </View>

        {/* Live Radar Scanner Box */}
        <View
          style={[
            styles.radarBox,
            {
              backgroundColor: theme.bgSurface,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Svg width={78} height={78} viewBox="0 0 78 78">
            <Circle
              cx="39"
              cy="39"
              r="34"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.3}
              strokeWidth="1"
              fill="none"
            />
            <Circle
              cx="39"
              cy="39"
              r="22"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.45}
              strokeWidth="1"
              fill="none"
            />
            <Circle
              cx="39"
              cy="39"
              r="10"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.6}
              strokeWidth="1"
              fill="none"
            />
            <Line
              x1="39"
              y1="39"
              x2="66"
              y2="18"
              stroke={SignalColors.meshCyan}
              strokeWidth="2"
            />
            <Circle cx="56" cy="24" r="4" fill={SignalColors.receiveGreen} />
          </Svg>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.radarLabel, { color: SignalColors.meshCyan }]}>
              PROXIMITY RADAR ACTIVE
            </Text>
            <Text style={[styles.radarTitle, { color: theme.textPrimary }]}>
              {statusNote}
            </Text>
            <Text style={[styles.radarSub, { color: theme.textSecondary }]}>
              Bluetooth LE + Wi-Fi Direct + 6-Digit Relay
            </Text>
          </View>
        </View>

        {/* 2x2 Pairing Methods Grid */}
        <View style={styles.grid}>
          {/* 1. NFC Tap */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setStatusNote("Hold top edges of both phones together...");
            }}
            style={[
              styles.gridCard,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.cardTag, { color: theme.textSecondary }]}>
              01 / NFC
            </Text>
            <Text style={[styles.gridTitle, { color: theme.textPrimary }]}>
              Tap Phones (NFC)
            </Text>
            <Ionicons
              name="phone-portrait-outline"
              size={26}
              color={SignalColors.meshCyan}
            />
            <Text style={[styles.gridDesc, { color: theme.textSecondary }]}>
              Hold top edges together
            </Text>
          </Pressable>

          {/* 2. QR Code */}
          <Pressable
            onPress={() => launchDeck(myCode, "WIFI_DIRECT")}
            style={[
              styles.gridCard,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.cardTag, { color: theme.textSecondary }]}>
              02 / OPTICAL
            </Text>
            <Text style={[styles.gridTitle, { color: theme.textPrimary }]}>
              Scan QR Code
            </Text>
            <Svg width={44} height={44} viewBox="0 0 44 44">
              <Rect
                x="2"
                y="2"
                width="14"
                height="14"
                stroke="#F4F6FA"
                strokeWidth="2.5"
                fill="none"
              />
              <Rect
                x="6"
                y="6"
                width="6"
                height="6"
                fill={SignalColors.meshCyan}
              />
              <Rect
                x="28"
                y="2"
                width="14"
                height="14"
                stroke="#F4F6FA"
                strokeWidth="2.5"
                fill="none"
              />
              <Rect x="32" y="6" width="6" height="6" fill="#F4F6FA" />
              <Rect
                x="2"
                y="28"
                width="14"
                height="14"
                stroke="#F4F6FA"
                strokeWidth="2.5"
                fill="none"
              />
              <Rect x="6" y="32" width="6" height="6" fill="#F4F6FA" />
              <Rect
                x="22"
                y="22"
                width="8"
                height="8"
                fill={SignalColors.transmitOrange}
              />
              <Rect x="34" y="30" width="8" height="12" fill="#F4F6FA" />
            </Svg>
            <Text style={[styles.gridDesc, { color: SignalColors.meshCyan }]}>
              Tap to open channel
            </Text>
          </Pressable>

          {/* 3. Nearby Radar Auto */}
          <View
            style={[
              styles.gridCard,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Text
              style={[styles.cardTag, { color: SignalColors.receiveGreen }]}
            >
              03 / AUTO RADAR
            </Text>
            <Text style={[styles.gridTitle, { color: theme.textPrimary }]}>
              Partner Unit
            </Text>
            <Text style={[styles.gridDesc, { color: theme.textSecondary }]}>
              4m away • Wi-Fi Direct
            </Text>
            <Pressable
              onPress={() => launchDeck(myCode, "WIFI_DIRECT")}
              style={[
                styles.connectBtn,
                { backgroundColor: SignalColors.meshCyan },
              ]}
            >
              <Text style={styles.connectBtnText}>CONNECT</Text>
            </Pressable>
          </View>

          {/* 4. 6-Digit Frequency Code */}
          <Pressable
            onPress={regenerateCode}
            style={[
              styles.gridCard,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.cardTag, { color: theme.textSecondary }]}>
              04 / FREQ CODE
            </Text>
            <Text style={[styles.gridTitle, { color: theme.textPrimary }]}>
              Your Channel ID
            </Text>
            <Text style={[styles.freqCode, { color: SignalColors.meshCyan }]}>
              {formattedMyCode}
            </Text>
            <Text style={[styles.gridDesc, { color: theme.textSecondary }]}>
              Tap to generate new
            </Text>
          </Pressable>
        </View>

        {/* Enter Partner's 6-Digit Code Bar */}
        <View
          style={[
            styles.joinBox,
            {
              backgroundColor: theme.bgSurface,
              borderColor: theme.borderStrong,
            },
          ]}
        >
          <Text style={[styles.cardTag, { color: theme.textSecondary }]}>
            JOIN PARTNER'S 6-DIGIT FREQUENCY CODE
          </Text>
          <View style={styles.inputRow}>
            <TextInput
              value={partnerCode}
              onChangeText={setPartnerCode}
              placeholder="e.g. 849210"
              placeholderTextColor={theme.textSecondary}
              keyboardType="number-pad"
              maxLength={6}
              style={[
                styles.input,
                { color: theme.textPrimary, borderColor: theme.borderSubtle },
              ]}
            />
            <Pressable
              onPress={() =>
                launchDeck(
                  partnerCode.length === 6 ? partnerCode : myCode,
                  "AUTO_SMART",
                )
              }
              style={[
                styles.joinBtn,
                { backgroundColor: SignalColors.transmitOrange },
              ]}
            >
              <Text style={styles.joinBtnText}>ENTER DECK</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, gap: 16 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  brandText: {
    color: "#F4F6FA",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1.6,
  },
  pagePill: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pagePillText: { fontSize: 11, fontWeight: "600" },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  title: { fontSize: 22, fontWeight: "700" },
  radarBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 14,
  },
  radarLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 1.2 },
  radarTitle: { fontSize: 14, fontWeight: "600" },
  radarSub: { fontSize: 11 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  gridCard: {
    width: "48%",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 8,
    justifyContent: "space-between",
    minHeight: 142,
  },
  cardTag: { fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  gridTitle: { fontSize: 14, fontWeight: "700" },
  gridDesc: { fontSize: 11 },
  freqCode: { fontSize: 19, fontWeight: "800", letterSpacing: 1.5 },
  connectBtn: { borderRadius: 8, paddingVertical: 8, alignItems: "center" },
  connectBtnText: {
    color: "#0B0C0E",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },
  joinBox: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 10 },
  inputRow: { flexDirection: "row", gap: 10 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 2,
    backgroundColor: "#0B0C0E",
  },
  joinBtn: {
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  joinBtnText: {
    color: "#F4F6FA",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
  },
});
