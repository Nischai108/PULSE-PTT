import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SignalColors, Themes } from "../theme/tokens";
import { RadioState } from "./PTTMasterButton";

interface Props {
  state: RadioState;
  elapsedSeconds: number;
  dbLevel: number;
  transcriptText?: string;
  speakerName?: string;
}

const BAR_COUNT = 24;

export function AudioVisualizerDeck({
  state,
  elapsedSeconds,
  dbLevel,
  transcriptText,
  speakerName = "ALEX",
}: Props) {
  const theme = Themes.tacticalDark;
  const [bars, setBars] = useState<number[]>(Array(BAR_COUNT).fill(6));

  useEffect(() => {
    if (state === "IDLE" || state === "CONNECTING") {
      setBars(Array(BAR_COUNT).fill(6));
      return;
    }

    const interval = setInterval(() => {
      setBars(
        Array.from({ length: BAR_COUNT }, (_, i) => {
          const centerWeight =
            1 - Math.abs(i - BAR_COUNT / 2) / (BAR_COUNT / 2);
          const randomSpike = Math.random() * 34 * (0.4 + centerWeight * 0.8);
          return Math.max(6, Math.round(randomSpike));
        }),
      );
    }, 90);

    return () => clearInterval(interval);
  }, [state]);

  const activeColor =
    state === "TRANSMITTING"
      ? SignalColors.transmitOrange
      : state === "RECEIVING"
        ? SignalColors.receiveGreen
        : theme.textSecondary;

  const statusHeader =
    state === "TRANSMITTING"
      ? "LIVE UPLINK • TRANSMITTING"
      : state === "RECEIVING"
        ? `INCOMING • ${speakerName} IS TALKING`
        : "CHANNEL CLEAR • READY TO TRANSMIT";

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const rem = (secs % 60).toString().padStart(2, "0");
    return `${mins}:${rem}`;
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.bgSurface,
          borderColor: state === "IDLE" ? theme.borderSubtle : activeColor,
        },
      ]}
    >
      {/* Top Telemetry Row */}
      <View style={styles.topRow}>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: activeColor }]} />
          <Text style={[styles.statusText, { color: activeColor }]}>
            {statusHeader}
          </Text>
        </View>
        <Text style={[styles.timerText, { color: theme.textPrimary }]}>
          {formatTime(elapsedSeconds)}
        </Text>
      </View>

      {/* Equalizer Waveform Bars */}
      <View style={styles.waveformBox}>
        {bars.map((height, idx) => (
          <View
            key={idx}
            style={[
              styles.bar,
              {
                height,
                backgroundColor:
                  state === "IDLE" ? theme.borderStrong : activeColor,
              },
            ]}
          />
        ))}
      </View>

      {/* VU Decibel Strip */}
      <View style={styles.vuRow}>
        <Text style={[styles.vuLabel, { color: theme.textSecondary }]}>
          AUDIO LEVEL
        </Text>
        <Text style={[styles.vuValue, { color: activeColor }]}>
          {state === "IDLE" ? "-- dB" : `${dbLevel} dB`}
        </Text>
      </View>

      {/* Live Speech-to-Text Caption Box (Shown during Incoming Voice) */}
      {state === "RECEIVING" && (
        <View
          style={[
            styles.transcriptBox,
            { borderColor: SignalColors.receiveGreen },
          ]}
        >
          <Text
            style={[styles.transcriptTag, { color: SignalColors.receiveGreen }]}
          >
            LIVE SPEECH-TO-TEXT
          </Text>
          <Text style={[styles.transcriptBody, { color: theme.textPrimary }]}>
            "{transcriptText}"
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  timerText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1,
  },
  waveformBox: {
    height: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  bar: {
    width: 4,
    borderRadius: 2,
  },
  vuRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#2A2E37",
    paddingTop: 8,
  },
  vuLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1,
  },
  vuValue: {
    fontSize: 11,
    fontWeight: "700",
  },
  transcriptBox: {
    backgroundColor: "rgba(0, 230, 118, 0.08)",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  transcriptTag: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  transcriptBody: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
});
