import { Ionicons } from "@expo/vector-icons";
import {
  AudioModule,
  createAudioPlayer,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
} from "expo-audio";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AudioVisualizerDeck } from "../components/AudioVisualizerDeck";
import { PTTMasterButton, RadioState } from "../components/PTTMasterButton";
import { PeerDevice, radioEngine } from "../services/TransportManager";
import { SignalColors, Themes } from "../theme/tokens";

export default function RadioDeckScreen() {
  useKeepAwake();

  const {
    channel = "849210",
    freq = "462.637 MHz",
    transport = "AUTO_SMART",
  } = useLocalSearchParams<{
    channel?: string;
    freq?: string;
    transport?: string;
  }>();

  const theme = Themes.tacticalDark;
  const [radioState, setRadioState] = useState<RadioState>("IDLE");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [dbLevel, setDbLevel] = useState(-14);
  const [linkStatus, setLinkStatus] = useState<
    "CONNECTED" | "DISCONNECTED" | "CONNECTING"
  >("CONNECTING");
  const [peers, setPeers] = useState<PeerDevice[]>([]);
  const [incomingSpeaker, setIncomingSpeaker] = useState("PARTNER");
  const [incomingText, setIncomingText] = useState("Ready on channel.");

  const [isMuted, setIsMuted] = useState(false);
  const [isVoxEnabled, setIsVoxEnabled] = useState(false);
  const [isMorseFlash, setIsMorseFlash] = useState(false);

  const recorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    isMeteringEnabled: true,
  });

  useEffect(() => {
    (async () => {
      try {
        await AudioModule.requestRecordingPermissionsAsync();
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });
      } catch {}
    })();

    radioEngine.connect(channel, transport as any);

    const unsubscribe = radioEngine.subscribe((event) => {
      if (event.type === "STATE") setRadioState(event.payload);
      if (event.type === "DB_LEVEL") setDbLevel(event.payload);
      if (event.type === "CONNECTION_STATUS") setLinkStatus(event.payload);
      if (event.type === "PEERS") setPeers(event.payload);
      if (event.type === "TRANSCRIPT") {
        setIncomingSpeaker(event.payload.speaker);
        setIncomingText(event.payload.text);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      if (event.type === "AUDIO_BURST") {
        setIncomingSpeaker(event.payload.speaker);
        setIncomingText("Voice transmission received • Playing audio...");
        try {
          const player = createAudioPlayer({
            uri: `data:audio/m4a;base64,${event.payload.base64Audio}`,
          });
          player.play();
        } catch {}
      }
    });

    return () => {
      unsubscribe();
    };
  }, [channel, transport]);

  useEffect(() => {
    if (radioState !== "TRANSMITTING" && radioState !== "RECEIVING") {
      setElapsedSeconds(0);
      return;
    }

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (radioState === "TRANSMITTING") {
        const simulatedDb = -Math.floor(8 + Math.random() * 14);
        setDbLevel(simulatedDb);
        radioEngine.sendMeterLevel(simulatedDb);
      }
    }, 500);

    return () => clearInterval(timer);
  }, [radioState]);

  const handleStartTransmit = async () => {
    if (isMuted) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    const allowed = radioEngine.startTransmit();
    if (!allowed) return;

    try {
      await recorder.prepareToRecordAsync({
        ...RecordingPresets.HIGH_QUALITY,
        isMeteringEnabled: true,
      });
      recorder.record();
    } catch {}
  };

  const handleStopTransmit = async () => {
    let base64Audio: string | undefined;
    try {
      await recorder.stop();
      if (recorder.uri) {
        const response = await fetch(recorder.uri);
        const blob = await response.blob();
        base64Audio = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(",")[1]);
          };
          reader.readAsDataURL(blob);
        });
      }
    } catch {}

    radioEngine.stopTransmit(base64Audio);
  };

  const triggerIncomingDemo = () => {
    if (radioState === "RECEIVING") {
      setRadioState("IDLE");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIncomingSpeaker("ALEX");
    setIncomingText(
      "Heading to the north trailhead now, meet by the blue van in 5.",
    );
    setRadioState("RECEIVING");
  };

  const sendBuzzPing = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setTimeout(
      () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
      140,
    );
  };

  const frameGlowColor =
    radioState === "TRANSMITTING"
      ? SignalColors.transmitOrange
      : radioState === "RECEIVING"
        ? SignalColors.receiveGreen
        : "transparent";

  return (
    <SafeAreaView
      style={[
        styles.safe,
        {
          backgroundColor: isMorseFlash ? "#2A2E37" : theme.bgCanvas,
          borderColor: frameGlowColor,
          borderWidth: radioState === "IDLE" ? 0 : 2,
        },
      ]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {/* Status Header Bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/tuner" as any,
                params: { channel, transport },
              })
            }
            style={styles.channelTrigger}
          >
            <Ionicons
              name="radio-outline"
              size={18}
              color={SignalColors.transmitOrange}
            />
            <View>
              <Text style={[styles.channelCode, { color: theme.textPrimary }]}>
                CH {channel.slice(0, 3)}-{channel.slice(3)}
              </Text>
              <Text style={[styles.freqSub, { color: theme.textSecondary }]}>
                {freq} • {linkStatus === "CONNECTED" ? "ONLINE" : "STANDBY"}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() =>
              router.push({
                pathname: "/radar" as any,
                params: { channel, transport },
              })
            }
            style={[
              styles.mediumBadge,
              {
                borderColor:
                  linkStatus === "CONNECTED"
                    ? SignalColors.receiveGreen
                    : SignalColors.meshCyan,
              },
            ]}
          >
            <View
              style={[
                styles.cyanDot,
                {
                  backgroundColor:
                    linkStatus === "CONNECTED"
                      ? SignalColors.receiveGreen
                      : SignalColors.meshCyan,
                },
              ]}
            />
            <Text
              style={[
                styles.mediumText,
                {
                  color:
                    linkStatus === "CONNECTED"
                      ? SignalColors.receiveGreen
                      : SignalColors.meshCyan,
                },
              ]}
            >
              {transport}
            </Text>
          </Pressable>
        </View>

        {/* 5-Screen Tactical Utility Dock (08 Tuner, 09 Logs, 10 Car, 11 SOS, 12 Setup) */}
        <View style={styles.utilityBar}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/tuner" as any,
                params: { channel, transport },
              })
            }
            style={[
              styles.utilBtn,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Ionicons
              name="options-outline"
              size={15}
              color={SignalColors.meshCyan}
            />
            <Text style={[styles.utilText, { color: theme.textPrimary }]}>
              TUNER
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/history" as any)}
            style={[
              styles.utilBtn,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Ionicons name="list-outline" size={15} color={theme.textPrimary} />
            <Text style={[styles.utilText, { color: theme.textPrimary }]}>
              LOGS
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              router.push({ pathname: "/carmode" as any, params: { channel } })
            }
            style={[
              styles.utilBtn,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Ionicons
              name="car-sport-outline"
              size={15}
              color={theme.textPrimary}
            />
            <Text style={[styles.utilText, { color: theme.textPrimary }]}>
              CAR
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/sos" as any)}
            style={[
              styles.utilBtn,
              {
                backgroundColor: "#260B10",
                borderColor: SignalColors.alertRed,
              },
            ]}
          >
            <Ionicons
              name="warning-outline"
              size={15}
              color={SignalColors.alertRed}
            />
            <Text style={[styles.utilText, { color: SignalColors.alertRed }]}>
              SOS
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/settings" as any)}
            style={[
              styles.utilBtn,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Ionicons
              name="settings-outline"
              size={15}
              color={theme.textPrimary}
            />
            <Text style={[styles.utilText, { color: theme.textPrimary }]}>
              SETUP
            </Text>
          </Pressable>
        </View>

        {/* Connected Peers Strip */}
        <View style={styles.peersRow}>
          <View style={styles.peerChips}>
            {peers.length > 0 ? (
              peers.map((p) => (
                <View
                  key={p.id}
                  style={[
                    styles.peerChip,
                    {
                      backgroundColor: theme.bgSurface,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.onlineDot,
                      { backgroundColor: SignalColors.receiveGreen },
                    ]}
                  />
                  <Text style={[styles.peerName, { color: theme.textPrimary }]}>
                    {p.name}
                  </Text>
                </View>
              ))
            ) : (
              <View
                style={[
                  styles.peerChip,
                  {
                    backgroundColor: theme.bgSurface,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.onlineDot,
                    { backgroundColor: SignalColors.meshCyan },
                  ]}
                />
                <Text style={[styles.peerName, { color: theme.textPrimary }]}>
                  {radioEngine.getDeviceName()} (You)
                </Text>
              </View>
            )}
          </View>

          <Pressable
            onPress={triggerIncomingDemo}
            style={[
              styles.simBtn,
              {
                borderColor:
                  radioState === "RECEIVING"
                    ? SignalColors.receiveGreen
                    : theme.borderStrong,
              },
            ]}
          >
            <Text
              style={[
                styles.simBtnText,
                {
                  color:
                    radioState === "RECEIVING"
                      ? SignalColors.receiveGreen
                      : theme.textSecondary,
                },
              ]}
            >
              {radioState === "RECEIVING" ? "END RX" : "TEST RX"}
            </Text>
          </Pressable>
        </View>

        {/* Live Audio Visualizer & Transcript Card */}
        <AudioVisualizerDeck
          state={radioState}
          elapsedSeconds={Math.floor(elapsedSeconds / 2)}
          dbLevel={dbLevel}
          speakerName={incomingSpeaker}
          transcriptText={incomingText}
        />

        {/* 4-Button Hardware Quick Action Strip */}
        <View style={styles.quickStrip}>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              setIsMuted(!isMuted);
            }}
            style={[
              styles.quickKey,
              {
                backgroundColor: isMuted ? "#2A1216" : theme.bgSurface,
                borderColor: isMuted
                  ? SignalColors.alertRed
                  : theme.borderSubtle,
              },
            ]}
          >
            <Ionicons
              name={isMuted ? "mic-off" : "mic-outline"}
              size={18}
              color={isMuted ? SignalColors.alertRed : theme.textPrimary}
            />
            <Text style={[styles.quickLabel, { color: theme.textSecondary }]}>
              MUTE
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              setIsVoxEnabled(!isVoxEnabled);
            }}
            style={[
              styles.quickKey,
              {
                backgroundColor: isVoxEnabled ? "#10241A" : theme.bgSurface,
                borderColor: isVoxEnabled
                  ? SignalColors.receiveGreen
                  : theme.borderSubtle,
              },
            ]}
          >
            <Ionicons
              name="headset-outline"
              size={18}
              color={
                isVoxEnabled ? SignalColors.receiveGreen : theme.textPrimary
              }
            />
            <Text style={[styles.quickLabel, { color: theme.textSecondary }]}>
              VOX
            </Text>
          </Pressable>

          <Pressable
            onPress={sendBuzzPing}
            style={[
              styles.quickKey,
              {
                backgroundColor: theme.bgSurface,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Ionicons
              name="notifications-outline"
              size={18}
              color={SignalColors.transmitOrange}
            />
            <Text style={[styles.quickLabel, { color: theme.textSecondary }]}>
              BUZZ
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              setIsMorseFlash(!isMorseFlash);
            }}
            style={[
              styles.quickKey,
              {
                backgroundColor: isMorseFlash ? "#1E293B" : theme.bgSurface,
                borderColor: isMorseFlash
                  ? SignalColors.meshCyan
                  : theme.borderSubtle,
              },
            ]}
          >
            <Ionicons
              name="flashlight-outline"
              size={18}
              color={isMorseFlash ? SignalColors.meshCyan : theme.textPrimary}
            />
            <Text style={[styles.quickLabel, { color: theme.textSecondary }]}>
              MORSE
            </Text>
          </Pressable>
        </View>

        {/* Bottom Thumb Zone: Master PTT Button */}
        <View style={styles.pttZone}>
          <PTTMasterButton
            state={radioState}
            size={205}
            onPressIn={handleStartTransmit}
            onPressOut={handleStopTransmit}
          />
          <Text style={[styles.footerHint, { color: theme.textSecondary }]}>
            {isMuted
              ? "MICROPHONE MUTED — TAP MUTE TO UNLOCK"
              : radioState === "TRANSMITTING"
                ? "RELEASE TO SEND • VOICE BURST ARMED"
                : "PRESS AND HOLD TO TRANSMIT"}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    padding: 16,
    gap: 13,
    flexGrow: 1,
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  channelTrigger: { flexDirection: "row", alignItems: "center", gap: 8 },
  channelCode: { fontSize: 16, fontWeight: "800", letterSpacing: 1.2 },
  freqSub: { fontSize: 10, fontWeight: "600" },
  mediumBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "rgba(0, 209, 255, 0.08)",
  },
  cyanDot: { width: 6, height: 6, borderRadius: 3 },
  mediumText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.8 },
  utilityBar: { flexDirection: "row", justifyContent: "space-between", gap: 6 },
  utilBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 9,
    paddingVertical: 7,
    alignItems: "center",
    gap: 3,
  },
  utilText: { fontSize: 9, fontWeight: "800", letterSpacing: 0.7 },
  peersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  peerChips: { flexDirection: "row", gap: 8, flexWrap: "wrap", flex: 1 },
  peerChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  onlineDot: { width: 6, height: 6, borderRadius: 3 },
  peerName: { fontSize: 11, fontWeight: "600" },
  simBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  simBtnText: { fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  quickStrip: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  quickKey: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: "center",
    gap: 5,
  },
  quickLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  pttZone: { alignItems: "center", gap: 10, paddingBottom: 4 },
  footerHint: { fontSize: 10, fontWeight: "700", letterSpacing: 1.2 },
});
