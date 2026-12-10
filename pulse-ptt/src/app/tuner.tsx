import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Line } from "react-native-svg";
import { SignalColors, Themes } from "../theme/tokens";

const PRESET_CHANNELS = [
  { ch: "01", code: "849210", freq: "462.562 MHz", label: "CALLING" },
  { ch: "04", code: "404112", freq: "462.637 MHz", label: "TRAIL" },
  { ch: "07", code: "707889", freq: "462.712 MHz", label: "BASECAMP" },
  { ch: "09", code: "911000", freq: "467.562 MHz", label: "GUARD" },
  { ch: "12", code: "120450", freq: "467.662 MHz", label: "CONVOY" },
  { ch: "16", code: "160999", freq: "467.712 MHz", label: "RESCUE" },
];

const CTCSS_TONES = ["OFF", "67.0 Hz", "88.5 Hz", "103.5 Hz", "141.3 Hz"];

export default function RotaryTunerScreen() {
  const { channel = "849210", transport = "AUTO_SMART" } =
    useLocalSearchParams<{
      channel?: string;
      transport?: string;
    }>();

  const theme = Themes.tacticalDark;
  const [selectedIndex, setSelectedIndex] = useState(1);
  const [ctcss, setCtcss] = useState("88.5 Hz");

  const activePreset = PRESET_CHANNELS[selectedIndex];
  const dialAngle = -120 + selectedIndex * 48;

  const stepChannel = (delta: number) => {
    Haptics.selectionAsync();
    setSelectedIndex(
      (prev) =>
        (prev + delta + PRESET_CHANNELS.length) % PRESET_CHANNELS.length,
    );
  };

  const applyChannel = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.replace({
      pathname: "/deck" as any,
      params: {
        channel: activePreset.code,
        freq: activePreset.freq,
        transport,
      },
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={20} color={theme.textPrimary} />
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Channel Tuner
            </Text>
          </Pressable>
          <View style={[styles.pagePill, { borderColor: theme.borderSubtle }]}>
            <Text style={[styles.pagePillText, { color: theme.textSecondary }]}>
              08 / 12
            </Text>
          </View>
        </View>

        {/* Digital Frequency Readout */}
        <View
          style={[
            styles.readoutCard,
            {
              backgroundColor: theme.bgSurface,
              borderColor: theme.borderStrong,
            },
          ]}
        >
          <View style={styles.readoutTop}>
            <Text style={[styles.tag, { color: SignalColors.meshCyan }]}>
              CH {activePreset.ch} • {activePreset.label}
            </Text>
            <Text style={[styles.tag, { color: theme.textSecondary }]}>
              CTCSS {ctcss}
            </Text>
          </View>
          <Text style={[styles.freqHero, { color: theme.textPrimary }]}>
            {activePreset.freq}
          </Text>
          <Text
            style={[styles.codeSub, { color: SignalColors.transmitOrange }]}
          >
            RELAY ID: {activePreset.code.slice(0, 3)} -{" "}
            {activePreset.code.slice(3)}
          </Text>
        </View>

        {/* Tactile Rotary Knob */}
        <View style={styles.dialSection}>
          <Pressable
            onPress={() => stepChannel(-1)}
            style={[
              styles.stepBtn,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Ionicons name="remove" size={24} color={theme.textPrimary} />
          </Pressable>

          <Svg width={180} height={180} viewBox="0 0 180 180">
            <Circle
              cx="90"
              cy="90"
              r="82"
              stroke={theme.borderStrong}
              strokeWidth="2"
              fill="#111317"
            />
            <Circle
              cx="90"
              cy="90"
              r="68"
              stroke={SignalColors.meshCyan}
              strokeOpacity={0.4}
              strokeWidth="1.5"
              strokeDasharray="6 6"
              fill="none"
            />
            <Circle
              cx="90"
              cy="90"
              r="52"
              fill={theme.bgSurfaceElevated}
              stroke={theme.borderSubtle}
              strokeWidth="2"
            />
            <Line
              x1="90"
              y1="90"
              x2={90 + 42 * Math.sin((dialAngle * Math.PI) / 180)}
              y2={90 - 42 * Math.cos((dialAngle * Math.PI) / 180)}
              stroke={SignalColors.transmitOrange}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <Circle cx="90" cy="90" r="8" fill={SignalColors.transmitOrange} />
          </Svg>

          <Pressable
            onPress={() => stepChannel(1)}
            style={[
              styles.stepBtn,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Ionicons name="add" size={24} color={theme.textPrimary} />
          </Pressable>
        </View>

        {/* Preset Banks */}
        <View style={styles.grid}>
          {PRESET_CHANNELS.map((item, idx) => {
            const active = idx === selectedIndex;
            return (
              <Pressable
                key={item.ch}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedIndex(idx);
                }}
                style={[
                  styles.presetCard,
                  {
                    backgroundColor: active ? "#101B21" : theme.bgSurface,
                    borderColor: active
                      ? SignalColors.meshCyan
                      : theme.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.presetCh,
                    {
                      color: active ? SignalColors.meshCyan : theme.textPrimary,
                    },
                  ]}
                >
                  CH {item.ch}
                </Text>
                <Text
                  style={[styles.presetLabel, { color: theme.textSecondary }]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* CTCSS Privacy Squelch Code */}
        <View style={styles.ctcssSection}>
          <Text style={[styles.tag, { color: theme.textSecondary }]}>
            PRIVACY SQUELCH TONE (CTCSS)
          </Text>
          <View style={styles.toneRow}>
            {CTCSS_TONES.map((tone) => {
              const active = ctcss === tone;
              return (
                <Pressable
                  key={tone}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setCtcss(tone);
                  }}
                  style={[
                    styles.toneChip,
                    {
                      backgroundColor: active
                        ? SignalColors.meshCyan
                        : theme.bgSurface,
                      borderColor: active
                        ? SignalColors.meshCyan
                        : theme.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.toneText,
                      { color: active ? "#0B0C0E" : theme.textPrimary },
                    ]}
                  >
                    {tone}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Lock Frequency CTA */}
        <Pressable
          onPress={applyChannel}
          style={[
            styles.lockBtn,
            { backgroundColor: SignalColors.transmitOrange },
          ]}
        >
          <Ionicons name="radio" size={18} color="#F4F6FA" />
          <Text style={styles.lockBtnText}>TUNE & RETURN TO DECK</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    padding: 18,
    gap: 16,
    flexGrow: 1,
    justifyContent: "space-between",
  },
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
  readoutCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 6,
  },
  readoutTop: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  tag: { fontSize: 10, fontWeight: "700", letterSpacing: 1.1 },
  freqHero: { fontSize: 30, fontWeight: "800", letterSpacing: 1.5 },
  codeSub: { fontSize: 12, fontWeight: "700", letterSpacing: 1.4 },
  dialSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  stepBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  presetCard: {
    width: "31%",
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  presetCh: { fontSize: 14, fontWeight: "800" },
  presetLabel: { fontSize: 10, fontWeight: "600", letterSpacing: 0.8 },
  ctcssSection: { gap: 8 },
  toneRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  toneChip: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  toneText: { fontSize: 11, fontWeight: "700" },
  lockBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 15,
  },
  lockBtnText: {
    color: "#F4F6FA",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
});
