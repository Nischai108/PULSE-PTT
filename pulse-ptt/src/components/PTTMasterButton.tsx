import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SignalColors, Themes } from "../theme/tokens";

export type RadioState = "IDLE" | "TRANSMITTING" | "RECEIVING" | "CONNECTING";

interface Props {
  state: RadioState;
  size?: number;
  onPressIn: () => void;
  onPressOut: () => void;
}

export function PTTMasterButton({
  state,
  size = 220,
  onPressIn,
  onPressOut,
}: Props) {
  const theme = Themes.tacticalDark;

  const ringColor =
    state === "TRANSMITTING"
      ? SignalColors.transmitOrange
      : state === "RECEIVING"
        ? SignalColors.receiveGreen
        : state === "CONNECTING"
          ? SignalColors.meshCyan
          : theme.borderStrong;

  const label =
    state === "TRANSMITTING"
      ? "TRANSMITTING"
      : state === "RECEIVING"
        ? "CHANNEL BUSY"
        : state === "CONNECTING"
          ? "SCANNING..."
          : "HOLD TO TALK";

  const subLabel =
    state === "TRANSMITTING"
      ? "01 / LIVE MIC"
      : state === "RECEIVING"
        ? "02 / INCOMING"
        : "00 / STANDBY";

  const handlePressIn = () => {
    if (state === "RECEIVING") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onPressIn();
  };

  const handlePressOut = () => {
    if (state === "TRANSMITTING") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onPressOut();
    }
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.outerBezel,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: ringColor,
          shadowColor: ringColor,
          shadowOpacity: state === "IDLE" ? 0 : 0.65,
        },
      ]}
    >
      <View
        style={[
          styles.innerDish,
          {
            width: size - 26,
            height: size - 26,
            borderRadius: (size - 26) / 2,
            backgroundColor:
              state === "TRANSMITTING" ? "#1E120D" : theme.bgSurface,
            borderColor: ringColor,
          },
        ]}
      >
        <Ionicons
          name={state === "RECEIVING" ? "lock-closed" : "mic"}
          size={30}
          color={state === "IDLE" ? theme.textPrimary : ringColor}
        />
        <Text
          style={[
            styles.mainLabel,
            { color: state === "IDLE" ? theme.textPrimary : ringColor },
          ]}
        >
          {label}
        </Text>
        <Text style={[styles.subLabel, { color: theme.textSecondary }]}>
          {subLabel}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outerBezel: {
    borderWidth: 3,
    backgroundColor: "#111317",
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 24,
    elevation: 10,
  },
  innerDish: {
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  mainLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  subLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.2,
  },
});
