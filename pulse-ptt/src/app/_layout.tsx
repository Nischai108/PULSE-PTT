import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Themes } from "../theme/tokens";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Themes.tacticalDark.bgCanvas },
          animation: "slide_from_right",
        }}
      />
    </>
  );
}
