import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useState } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { radioEngine } from "../services/TransportManager";
import { SignalColors, Themes } from "../theme/tokens";

export default function RadioSettingsScreen() {
  const theme = Themes.tacticalDark;
  const [rogerBeep, setRogerBeep] = useState(true);
  const [autoRecordLogs, setAutoRecordLogs] = useState(true);
  const [noiseSuppression, setNoiseSuppression] = useState(true);
  const [voxSensitivity, setVoxSensitivity] = useState<"LOW" | "MED" | "HIGH">(
    "MED",
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={20} color={theme.textPrimary} />
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Radio Hardware Setup
            </Text>
          </Pressable>
          <View style={[styles.pagePill, { borderColor: theme.borderSubtle }]}>
            <Text style={[styles.pagePillText, { color: theme.textSecondary }]}>
              12 / 12
            </Text>
          </View>
        </View>

        {/* Unit Identity Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.bgSurface,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.tag, { color: SignalColors.meshCyan }]}>
            STATION CALLSIGN
          </Text>
          <Text style={[styles.callsign, { color: theme.textPrimary }]}>
            {radioEngine.getDeviceName()}
          </Text>
          <Text style={[styles.desc, { color: theme.textSecondary }]}>
            CODEC: AAC-ELD LOW LATENCY • SAMPLE RATE: 44.1 kHz
          </Text>
        </View>

        {/* Toggles */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.bgSurface,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
                Roger Beep Tone
              </Text>
              <Text style={[styles.desc, { color: theme.textSecondary }]}>
                Play end-of-transmission chirp when releasing PTT
              </Text>
            </View>
            <Switch
              value={rogerBeep}
              onValueChange={(v) => {
                Haptics.selectionAsync();
                setRogerBeep(v);
              }}
              trackColor={{
                true: SignalColors.transmitOrange,
                false: theme.borderStrong,
              }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
                Wind & Engine Noise Filter
              </Text>
              <Text style={[styles.desc, { color: theme.textSecondary }]}>
                DSP vocal isolation for outdoor & vehicle use
              </Text>
            </View>
            <Switch
              value={noiseSuppression}
              onValueChange={(v) => {
                Haptics.selectionAsync();
                setNoiseSuppression(v);
              }}
              trackColor={{
                true: SignalColors.meshCyan,
                false: theme.borderStrong,
              }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>
                Offline Voice Replay Cache
              </Text>
              <Text style={[styles.desc, { color: theme.textSecondary }]}>
                Store last 50 voice bursts locally for instant replay
              </Text>
            </View>
            <Switch
              value={autoRecordLogs}
              onValueChange={(v) => {
                Haptics.selectionAsync();
                setAutoRecordLogs(v);
              }}
              trackColor={{
                true: SignalColors.receiveGreen,
                false: theme.borderStrong,
              }}
            />
          </View>
        </View>

        {/* VOX Sensitivity Selector */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.bgSurface,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.tag, { color: theme.textSecondary }]}>
            VOX HANDS-FREE TRIGGER THRESHOLD
          </Text>
          <View style={styles.voxRow}>
            {(["LOW", "MED", "HIGH"] as const).map((level) => {
              const active = voxSensitivity === level;
              return (
                <Pressable
                  key={level}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setVoxSensitivity(level);
                  }}
                  style={[
                    styles.voxBtn,
                    {
                      backgroundColor: active
                        ? SignalColors.receiveGreen
                        : theme.bgSurfaceElevated,
                      borderColor: active
                        ? SignalColors.receiveGreen
                        : theme.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.voxText,
                      { color: active ? "#0B0C0E" : theme.textPrimary },
                    ]}
                  >
                    {level}
                  </Text>
                </Pressable>
              );
            })}
          </View>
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
    alignItems: "center",
  },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  title: { fontSize: 18, fontWeight: "700" },
  pagePill: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pagePillText: { fontSize: 11, fontWeight: "600" },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 12 },
  tag: { fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  callsign: { fontSize: 22, fontWeight: "800", letterSpacing: 1.2 },
  desc: { fontSize: 12, lineHeight: 17 },
  settingRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  settingTitle: { fontSize: 15, fontWeight: "700", marginBottom: 2 },
  divider: { height: 1, backgroundColor: "#2A2E37" },
  voxRow: { flexDirection: "row", gap: 10 },
  voxBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  voxText: { fontSize: 12, fontWeight: "800", letterSpacing: 1 },
});
