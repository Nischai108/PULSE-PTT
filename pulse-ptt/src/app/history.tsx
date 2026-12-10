import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SignalColors, Themes } from "../theme/tokens";

const SAMPLE_LOGS = [
  {
    id: "1",
    direction: "RX",
    speaker: "ALEX",
    time: "14:48",
    duration: "00:06",
    medium: "WIFI_DIRECT",
    transcript:
      "Heading to the north trailhead now, meet by the blue van in 5.",
  },
  {
    id: "2",
    direction: "TX",
    speaker: "YOU",
    time: "14:46",
    duration: "00:04",
    medium: "AUTO_SMART",
    transcript: "Copy that. Battery at 88%, switching to channel 04.",
  },
  {
    id: "3",
    direction: "RX",
    speaker: "MAYA",
    time: "14:39",
    duration: "00:08",
    medium: "MESH (1 HOP)",
    transcript:
      "Ridge signal is clear through Sam’s relay node. Ready when you are.",
  },
];

export default function VoiceHistoryScreen() {
  const theme = Themes.tacticalDark;
  const [playingId, setPlayingId] = useState<string | null>(null);

  const togglePlay = (id: string) => {
    Haptics.selectionAsync();
    setPlayingId((prev) => (prev === id ? null : id));
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={20} color={theme.textPrimary} />
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Voice Replay Log
            </Text>
          </Pressable>
          <View style={[styles.pagePill, { borderColor: theme.borderSubtle }]}>
            <Text style={[styles.pagePillText, { color: theme.textSecondary }]}>
              09 / 12
            </Text>
          </View>
        </View>

        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          OFFLINE CACHED AUDIO BURSTS & AUTO-TRANSCRIPTS
        </Text>

        {/* Log Feed */}
        <View style={styles.feed}>
          {SAMPLE_LOGS.map((item) => {
            const isRx = item.direction === "RX";
            const accent = isRx
              ? SignalColors.receiveGreen
              : SignalColors.transmitOrange;
            const isPlaying = playingId === item.id;

            return (
              <View
                key={item.id}
                style={[
                  styles.logCard,
                  {
                    backgroundColor: theme.bgSurface,
                    borderColor: isPlaying ? accent : theme.borderSubtle,
                  },
                ]}
              >
                <View style={styles.logHeader}>
                  <View style={styles.speakerRow}>
                    <View
                      style={[styles.dirBadge, { backgroundColor: accent }]}
                    >
                      <Text style={styles.dirText}>{item.direction}</Text>
                    </View>
                    <Text
                      style={[styles.speakerName, { color: theme.textPrimary }]}
                    >
                      {item.speaker}
                    </Text>
                    <Text
                      style={[styles.metaText, { color: theme.textSecondary }]}
                    >
                      • {item.medium}
                    </Text>
                  </View>
                  <Text
                    style={[styles.metaText, { color: theme.textSecondary }]}
                  >
                    {item.time}
                  </Text>
                </View>

                <Text style={[styles.transcript, { color: theme.textPrimary }]}>
                  "{item.transcript}"
                </Text>

                <Pressable
                  onPress={() => togglePlay(item.id)}
                  style={[
                    styles.playBar,
                    { backgroundColor: theme.bgSurfaceElevated },
                  ]}
                >
                  <Ionicons
                    name={isPlaying ? "pause-circle" : "play-circle"}
                    size={24}
                    color={accent}
                  />
                  <View style={styles.waveTrack}>
                    {Array.from({ length: 18 }).map((_, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.waveBar,
                          {
                            height: 6 + ((idx * 7) % 14),
                            backgroundColor: isPlaying
                              ? accent
                              : theme.borderStrong,
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text
                    style={[styles.duration, { color: theme.textSecondary }]}
                  >
                    {item.duration}
                  </Text>
                </Pressable>
              </View>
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
  subtitle: { fontSize: 10, fontWeight: "700", letterSpacing: 1.2 },
  feed: { gap: 12 },
  logCard: { borderWidth: 1.5, borderRadius: 14, padding: 14, gap: 10 },
  logHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  speakerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dirBadge: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  dirText: { color: "#0B0C0E", fontSize: 10, fontWeight: "800" },
  speakerName: { fontSize: 13, fontWeight: "700" },
  metaText: { fontSize: 11, fontWeight: "600" },
  transcript: { fontSize: 14, lineHeight: 20 },
  playBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 10,
  },
  waveTrack: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  waveBar: { width: 3, borderRadius: 2 },
  duration: { fontSize: 11, fontWeight: "700" },
});
