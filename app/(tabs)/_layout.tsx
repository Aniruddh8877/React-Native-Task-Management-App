import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs >
      <Tabs.Screen name="index" options={{ headerTitle: "Home" }}  />
      <Tabs.Screen name="happ" options={{ headerTitle: "About"}} />
      <Tabs.Screen name="pp" options={{headerTitle:"Contact"}}/>
    </Tabs>
  );
}
