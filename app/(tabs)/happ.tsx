import { View, Text, StyleSheet, Linking, Pressable, ScrollView } from "react-native";
import { FontAwesome } from "@expo/vector-icons";

export default function Happ() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.name}>Aniruddh Sharma</Text>
      <Text style={styles.bio}>
        I am a passionate web developer interested in frontend and backend development.
        I'm currently learning modern tools like React, Next.js, Tailwind, and exploring
        UI/UX, Dart, C, C++, Python, Java, JavaScript, MySQL, and Machine Learning.
      </Text>

      <Text style={styles.contactTitle}>Connect with me</Text>

      <View style={styles.socialContainer}>
        <Pressable
          style={styles.socialButton}
          onPress={() => Linking.openURL("https://github.com/Aniruddh8877")}
        >
          <FontAwesome name="github" size={24} color="#fff" />
          <Text style={styles.socialText}>GitHub</Text>
        </Pressable>

        <Pressable
          style={styles.socialButton}
          onPress={() => Linking.openURL("https://www.linkedin.com/in/aniruddh-sharma")}
        >
          <FontAwesome name="linkedin" size={24} color="#fff" />
          <Text style={styles.socialText}>LinkedIn</Text>
        </Pressable>

        <Pressable
          style={styles.socialButton}
          onPress={() => Linking.openURL("mailto:your-email@example.com")}
        >
          <FontAwesome name="envelope" size={24} color="#fff" />
          <Text style={styles.socialText}>Email</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
    flexGrow: 1,
    backgroundColor: "#f9f9f9",
    alignItems: "center",
    padding: 20,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  bio: {
    fontSize: 18,
    textAlign: "center",
    color: "black",
    marginBottom: 20,

  },
  contactTitle: {
    paddingTop: 20,
    fontSize: 23,
    fontWeight: "600",
    marginBottom: 12,
    color: "#333",
  },
  socialContainer: {
    width: "100%",
    alignItems: "center",
    gap: 12,
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: "80%",
    justifyContent: "center",
  },
  socialText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 10,
    fontWeight: "500",
  },
});
