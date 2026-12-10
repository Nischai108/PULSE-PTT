import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { SignalColors, Themes } from "../theme/tokens";

export default function WelcomeScreen() {
  const theme = Themes.tacticalDark;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Top Hardware Header */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View
              style={[
                styles.ledDot,
                { backgroundColor: SignalColors.transmitOrange },
              ]}
            />
            <Text style={styles.brandText}>PULSE PTT</Text>
          </View>
          <View style={[styles.pagePill, { borderColor: theme.borderSubtle }]}>
            <Text style={[styles.pagePillText, { color: theme.textSecondary }]}>
              01 / 12
            </Text>
          </View>
        </View>

        {/* Hero Dual-Phone Radio Link Graphic */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: theme.bgSurface,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.telemetryLabel, { color: theme.textSecondary }]}>
            MULTI-TRANSPORT PTT ENGINE
          </Text>

          <Svg width={260} height={135} viewBox="0 0 260 135">
            {/* Concentric Signal Waves */}
            <Circle
              cx="130"
              cy="68"
              r="24"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.35}
              strokeWidth="1"
              fill="none"
            />
            <Circle
              cx="130"
              cy="68"
              r="44"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.2}
              strokeWidth="1"
              fill="none"
            />
            <Circle
              cx="130"
              cy="68"
              r="62"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.1}
              strokeWidth="1"
              fill="none"
            />

            {/* Left Phone */}
            <Rect
              x="24"
              y="20"
              width="54"
              height="96"
              rx="10"
              fill="#0B0C0E"
              stroke={SignalColors.meshCyan}
              strokeWidth="1.5"
            />
            <Circle
              cx="51"
              cy="68"
              r="14"
              stroke={SignalColors.meshCyan}
              strokeWidth="1.5"
              fill="none"
            />
            <Circle cx="51" cy="68" r="4" fill={SignalColors.meshCyan} />

            {/* Center Audio Waveform */}
            <Path
              d="M 88 68 L 102 68 L 109 48 L 118 88 L 127 42 L 136 92 L 145 54 L 152 68 L 172 68"
              stroke={SignalColors.transmitOrange}
              strokeWidth="2"
              fill="none"
            />

            {/* Right Phone */}
            <Rect
              x="182"
              y="20"
              width="54"
              height="96"
              rx="10"
              fill="#0B0C0E"
              stroke={theme.borderStrong}
              strokeWidth="1.5"
            />
            <Circle
              cx="209"
              cy="68"
              r="14"
              stroke={SignalColors.receiveGreen}
              strokeWidth="1.5"
              fill="none"
            />
            <Circle cx="209" cy="68" r="4" fill={SignalColors.receiveGreen} />
          </Svg>

          <View style={styles.heroFooter}>
            <Text
              style={[styles.telemetryLabel, { color: SignalColors.meshCyan }]}
            >
              01 / YOUR PHONE
            </Text>
            <Text
              style={[
                styles.telemetryLabel,
                { color: SignalColors.receiveGreen },
              ]}
            >
              02 / PARTNER
            </Text>
          </View>
        </View>

        {/* Headline */}
        <View style={styles.copyBlock}>
          <Text style={[styles.eyebrow, { color: SignalColors.meshCyan }]}>
            CHOOSE YOUR MODE
          </Text>
          <Text style={[styles.headline, { color: theme.textPrimary }]}>
            Turn two phones into instant walkie-talkies. Anywhere.
          </Text>
        </View>

        {/* Entry Mode Cards */}
        <View style={styles.cardsStack}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/pairing" as any,
                params: { mode: "OFFLINE_LOCAL" },
              })
            }
            style={({ pressed }) => [
              styles.modeCard,
              {
                backgroundColor: "#101B21",
                borderColor: SignalColors.meshCyan,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.iconBox,
                { backgroundColor: "rgba(0, 209, 255, 0.14)" },
              ]}
            >
              <Ionicons name="radio" size={22} color={SignalColors.meshCyan} />
            </View>
            <View style={styles.cardBody}>
              <Text
                style={[styles.cardTitle, { color: SignalColors.meshCyan }]}
              >
                Start Instant Offline Radio
              </Text>
              <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>
                Zero login required. Works via Bluetooth, Wi-Fi Direct & Local
                Mesh.
              </Text>
            </View>
            <Ionicons
              name="arrow-forward"
              size={18}
              color={SignalColors.meshCyan}
            />
          </Pressable>

          <Pressable
            onPress={() =>
              router.push({
                pathname: "/pairing" as any,
                params: { mode: "GLOBAL_5G" },
              })
            }
            style={({ pressed }) => [
              styles.modeCard,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.iconBox,
                { backgroundColor: theme.bgSurfaceElevated },
              ]}
            >
              <Ionicons
                name="globe-outline"
                size={22}
                color={theme.textPrimary}
              />
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
                Connect for Global Range
              </Text>
              <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>
                Pair via 6-digit frequency code & talk worldwide over 5G /
                Wi-Fi.
              </Text>
            </View>
            <Ionicons
              name="arrow-forward"
              size={18}
              color={theme.textSecondary}
            />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    padding: 20,
    gap: 22,
    flexGrow: 1,
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  ledDot: { width: 8, height: 8, borderRadius: 4 },
  brandText: {
    color: "#F4F6FA",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
  pagePill: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pagePillText: { fontSize: 11, fontWeight: "600", letterSpacing: 1 },
  heroCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 10,
  },
  heroFooter: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  telemetryLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 1.2 },
  copyBlock: { gap: 8 },
  eyebrow: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
  headline: { fontSize: 24, fontWeight: "700", lineHeight: 31 },
  cardsStack: { gap: 12, paddingBottom: 10 },
  modeCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 16,
    gap: 14,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBody: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 15, fontWeight: "700" },
  cardDesc: { fontSize: 12, lineHeight: 17 },
});
