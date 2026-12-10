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
import Svg, { Circle, Line, Text as SvgText } from "react-native-svg";
import { radioEngine, TransportMedium } from "../services/TransportManager";
import { SignalColors, Themes } from "../theme/tokens";

export default function MeshRadarScreen() {
  const { channel = "849210", transport = "AUTO_SMART" } =
    useLocalSearchParams<{
      channel?: string;
      transport?: string;
    }>();

  const theme = Themes.tacticalDark;
  const [selectedMode, setSelectedMode] = useState<TransportMedium>(
    (transport as TransportMedium) || "AUTO_SMART",
  );
  const [relayInput, setRelayInput] = useState(radioEngine.getRelayUrl());
  const [savedBanner, setSavedBanner] = useState(false);

  const modes: {
    id: TransportMedium;
    title: string;
    desc: string;
    badge: string;
  }[] = [
    {
      id: "AUTO_SMART",
      title: "Smart Auto-Switch (Active)",
      desc: "Seamlessly hands off between Bluetooth, Wi-Fi Direct, Mesh, and 5G without dropping audio.",
      badge: "EXTENDED RANGE • BALANCED BATTERY",
    },
    {
      id: "OFFLINE_LOCAL",
      title: "Offline Local Only (Zero Internet)",
      desc: "Forces Bluetooth LE + Wi-Fi Direct peer-to-peer mesh (~300m per hop).",
      badge: "LOCAL RANGE • 2X POWER",
    },
    {
      id: "CELLULAR_5G",
      title: "Global Internet Mode",
      desc: "Uses Cellular / Wi-Fi cloud relay for unlimited worldwide range.",
      badge: "WORLDWIDE RANGE • ULTRA BATTERY LIFE",
    },
  ];

  const handleSelectMode = (mode: TransportMedium) => {
    Haptics.selectionAsync();
    setSelectedMode(mode);
    radioEngine.setMedium(mode);
  };

  const handleSaveRelay = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await radioEngine.setRelayUrl(relayInput);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.eyebrow, { color: SignalColors.meshCyan }]}>
              LINK CONTROL / 07
            </Text>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Multi-Medium Link & Mesh Radar
            </Text>
          </View>
          <Pressable
            onPress={() => router.back()}
            style={[styles.closeBtn, { borderColor: theme.borderStrong }]}
          >
            <Ionicons name="close" size={16} color={theme.textPrimary} />
            <Text style={[styles.closeText, { color: theme.textPrimary }]}>
              Close
            </Text>
          </Pressable>
        </View>

        {/* Tactical Concentric Radar */}
        <View
          style={[
            styles.radarCard,
            {
              backgroundColor: theme.bgSurface,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.radarHeader}>
            <Text style={[styles.cardTag, { color: SignalColors.meshCyan }]}>
              LIVE TOPOLOGY • CH {channel}
            </Text>
            <Text
              style={[styles.cardTag, { color: SignalColors.receiveGreen }]}
            >
              3 PEERS IN MESH
            </Text>
          </View>

          <Svg width="100%" height={190} viewBox="0 0 320 190">
            {/* Radar Rings */}
            <Circle
              cx="160"
              cy="95"
              r="82"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.2}
              strokeWidth="1"
              fill="none"
            />
            <Circle
              cx="160"
              cy="95"
              r="54"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.35}
              strokeWidth="1"
              fill="none"
            />
            <Circle
              cx="160"
              cy="95"
              r="26"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.5}
              strokeWidth="1"
              fill="none"
            />
            <Line
              x1="78"
              y1="95"
              x2="242"
              y2="95"
              stroke={theme.borderSubtle}
              strokeWidth="1"
            />
            <Line
              x1="160"
              y1="13"
              x2="160"
              y2="177"
              stroke={theme.borderSubtle}
              strokeWidth="1"
            />

            {/* Mesh Hop Lines: YOU -> Alex -> Sam */}
            <Line
              x1="160"
              y1="95"
              x2="122"
              y2="68"
              stroke={SignalColors.receiveGreen}
              strokeWidth="1.5"
            />
            <Line
              x1="160"
              y1="95"
              x2="205"
              y2="118"
              stroke={SignalColors.meshCyan}
              strokeWidth="1.5"
            />
            <Line
              x1="205"
              y1="118"
              x2="232"
              y2="52"
              stroke={SignalColors.meshCyan}
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Center YOU Node */}
            <Circle cx="160" cy="95" r="6" fill={SignalColors.transmitOrange} />
            <SvgText
              x="160"
              y="112"
              fill="#F4F6FA"
              fontSize="9"
              fontWeight="bold"
              textAnchor="middle"
            >
              YOU
            </SvgText>

            {/* Peer 1: Alex */}
            <Circle cx="122" cy="68" r="5" fill={SignalColors.receiveGreen} />
            <SvgText
              x="108"
              y="60"
              fill={SignalColors.receiveGreen}
              fontSize="9"
              fontWeight="bold"
              textAnchor="end"
            >
              Alex • 18m
            </SvgText>

            {/* Peer 2: Maya */}
            <Circle cx="205" cy="118" r="5" fill={SignalColors.meshCyan} />
            <SvgText
              x="214"
              y="128"
              fill={SignalColors.meshCyan}
              fontSize="9"
              fontWeight="bold"
            >
              Maya • 85m
            </SvgText>

            {/* Peer 3: Sam (Mesh Hop) */}
            <Circle cx="232" cy="52" r="5" fill={SignalColors.meshCyan} />
            <SvgText
              x="232"
              y="42"
              fill="#8A94A6"
              fontSize="9"
              fontWeight="bold"
              textAnchor="middle"
            >
              Sam • 210m (1 Hop)
            </SvgText>
          </Svg>
        </View>

        {/* Relay Server Link Box (For 2-Phone Live Testing) */}
        <View
          style={[
            styles.relayCard,
            {
              backgroundColor: theme.bgSurface,
              borderColor: theme.borderStrong,
            },
          ]}
        >
          <Text
            style={[styles.cardTag, { color: SignalColors.transmitOrange }]}
          >
            2-PHONE RELAY SERVER URL (PC IP OR TUNNEL)
          </Text>
          <View style={styles.relayRow}>
            <TextInput
              value={relayInput}
              onChangeText={setRelayInput}
              placeholder="ws://192.168.1.42:8080"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.relayInput,
                { color: theme.textPrimary, borderColor: theme.borderSubtle },
              ]}
            />
            <Pressable
              onPress={handleSaveRelay}
              style={[
                styles.saveBtn,
                { backgroundColor: SignalColors.meshCyan },
              ]}
            >
              <Text style={styles.saveBtnText}>
                {savedBanner ? "LINKED" : "APPLY"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Transport Mode Selector */}
        <View style={styles.modesSection}>
          <Text style={[styles.sectionHeader, { color: theme.textPrimary }]}>
            Transport Mode Selector
          </Text>

          {modes.map((item) => {
            const active = selectedMode === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => handleSelectMode(item.id)}
                style={[
                  styles.modeCard,
                  {
                    backgroundColor: active ? "#101B21" : theme.bgSurface,
                    borderColor: active
                      ? SignalColors.meshCyan
                      : theme.borderSubtle,
                  },
                ]}
              >
                <View style={styles.modeTitleRow}>
                  <View
                    style={[
                      styles.radioDot,
                      {
                        backgroundColor: active
                          ? SignalColors.meshCyan
                          : "transparent",
                        borderColor: active
                          ? SignalColors.meshCyan
                          : theme.textSecondary,
                      },
                    ]}
                  />
                  <Text
                    style={[styles.modeTitle, { color: theme.textPrimary }]}
                  >
                    {item.title}
                  </Text>
                </View>
                <Text style={[styles.modeDesc, { color: theme.textSecondary }]}>
                  {item.desc}
                </Text>
                <Text
                  style={[
                    styles.modeBadge,
                    {
                      color: active
                        ? SignalColors.meshCyan
                        : theme.textSecondary,
                    },
                  ]}
                >
                  {item.badge}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 18, gap: 16 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  title: { fontSize: 18, fontWeight: "700", maxWidth: 240 },
  closeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  closeText: { fontSize: 12, fontWeight: "600" },
  radarCard: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 6 },
  radarHeader: { flexDirection: "row", justifyContent: "space-between" },
  cardTag: { fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  relayCard: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 8 },
  relayRow: { flexDirection: "row", gap: 8 },
  relayInput: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13,
    backgroundColor: "#0B0C0E",
  },
  saveBtn: {
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  saveBtnText: {
    color: "#0B0C0E",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },
  modesSection: { gap: 10 },
  sectionHeader: { fontSize: 15, fontWeight: "700" },
  modeCard: { borderWidth: 1.5, borderRadius: 14, padding: 14, gap: 6 },
  modeTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  radioDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5 },
  modeTitle: { fontSize: 14, fontWeight: "700" },
  modeDesc: { fontSize: 12, lineHeight: 17 },
  modeBadge: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.9,
    marginTop: 2,
  },
});
