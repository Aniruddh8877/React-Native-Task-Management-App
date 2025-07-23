import { Stack } from "expo-router";
import { LogBox } from "react-native";
LogBox.ignoreAllLogs(true);
export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
  {/* <Stack.Screen name="home" options={{ title: "Home" }} />
  <Stack.Screen name="profile" options={{ title: "Profile" }} />
  <Stack.Screen name="settings" options={{ title: "Settings" }} /> */}
</Stack>

  );
}
