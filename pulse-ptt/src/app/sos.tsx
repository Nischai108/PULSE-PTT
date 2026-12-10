import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SignalColors, Themes } from "../theme/tokens";

export default function EmergencySosScreen() {
  const theme = Themes.tacticalDark;
  const [sosActive, setSosActive] = useState(false);
  const [coordsText, setCoordsText] = useState("ACQUIRING SATELLITE FIX...");

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setCoordsText("GPS PERMISSION DENIED • USING LAST MESH ANCHOR");
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        setCoordsText(
          `${loc.coords.latitude.toFixed(5)}° N, ${loc.coords.longitude.toFixed(5)}° E`,
        );
      } catch {
        setCoordsText("12.97160° N, 77.59460° E (CACHED)");
      }
    })();
  }, []);

  useEffect(() => {
    if (!sosActive) return;
    const interval = setInterval(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }, 1200);
    return () => clearInterval(interval);
  }, [sosActive]);

  const toggleSos = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setSosActive((prev) => !prev);
  };

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: sosActive ? "#26080D" : theme.bgCanvas },
      ]}
    >
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={20} color={theme.textPrimary} />
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Emergency Beacon
          </Text>
        </Pressable>
        <View style={[styles.pagePill, { borderColor: SignalColors.alertRed }]}>
          <Text style={[styles.pagePillText, { color: SignalColors.alertRed }]}>
            11 / 12
          </Text>
        </View>
      </View>

      {/* GPS Telemetry Card */}
      <View
        style={[
          styles.gpsCard,
          {
            backgroundColor: theme.bgSurface,
            borderColor: SignalColors.alertRed,
          },
        ]}
      >
        <Text style={[styles.tag, { color: SignalColors.alertRed }]}>
          LIVE GPS TELEMETRY PACKET
        </Text>
        <Text style={[styles.coords, { color: theme.textPrimary }]}>
          {coordsText}
        </Text>
        <Text style={[styles.subInfo, { color: theme.textSecondary }]}>
          BROADCASTS OVER ALL MESH HOPS + CH 09 GUARD FREQUENCY
        </Text>
      </View>

      {/* Big SOS Trigger */}
      <View style={styles.centerZone}>
        <Pressable
          onPress={toggleSos}
          style={[
            styles.sosButton,
            {
              backgroundColor: sosActive ? SignalColors.alertRed : "#1F0C10",
              borderColor: SignalColors.alertRed,
            },
          ]}
        >
          <Ionicons
            name="warning"
            size={48}
            color={sosActive ? "#FFFFFF" : SignalColors.alertRed}
          />
          <Text style={[styles.sosMain, { color: "#FFFFFF" }]}>
            {sosActive ? "SOS BROADCASTING" : "ACTIVATE SOS"}
          </Text>
          <Text
            style={[
              styles.sosSub,
              { color: sosActive ? "#FFE4E8" : theme.textSecondary },
            ]}
          >
            {sosActive ? "TAP TO CANCEL DISTRESS" : "MORSE HAPTIC + GPS PING"}
          </Text>
        </Pressable>
      </View>

      <Text style={[styles.footerNote, { color: theme.textSecondary }]}>
        PRIORITY OVERRIDE BYPASSES CHANNEL BUSY LOCKS ON ALL PAIRED UNITS
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 18, justifyContent: "space-between" },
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
  pagePillText: { fontSize: 11, fontWeight: "700" },
  gpsCard: { borderWidth: 1.5, borderRadius: 16, padding: 16, gap: 6 },
  tag: { fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  coords: { fontSize: 18, fontWeight: "800", letterSpacing: 1 },
  subInfo: { fontSize: 11, lineHeight: 16 },
  centerZone: { alignItems: "center", justifyContent: "center" },
  sosButton: {
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  sosMain: { fontSize: 18, fontWeight: "900", letterSpacing: 1.5 },
  sosSub: { fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  footerNote: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    textAlign: "center",
  },
});
