import { BlurView } from "@react-native-community/blur";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React from "react";
import {
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { User } from "./types";
import type { RootStackParamList } from "../navigation/AppNavigator"; // Adjust path as needed

type Props = {
  user: User | null;
  onClose: () => void;
};

export default function UserProfileModal({ user, onClose }: Props) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  if (!user) {
    return (
      <View style={styles.center}>
        <Text>Loading user...</Text>
      </View>
    );
  }

  const goToProfile = () => {
    onClose();
    if (!user) return;

    // With React Navigation, you pass the object directly, no need to stringify.
    // Ensure 'ProfileScreen' is a valid name in your navigator.
    navigation.navigate("Profile", { userId: user._id });
  };

  return (
    <Modal transparent animationType="fade">
      {/* The API for BlurView is slightly different */}
      <BlurView
        style={StyleSheet.absoluteFill}
        blurType="dark" // Use blurType instead of tint
        blurAmount={10} // Control intensity with blurAmount
      />
      <View style={styles.center}>
        <View style={styles.card}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={{ fontSize: 20 }}>✕</Text>
          </TouchableOpacity>

          <Image source={{ uri: user.image }} style={styles.avatar} />
          <Text style={styles.name}>{user.name}</Text>

          <View style={styles.skillsContainer}>
            {user.skills.length > 0 ? (
              user.skills.map((skill, idx) => (
                <View key={idx} style={styles.skillChip}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.noSkillsText}>No skills added</Text>
            )}
          </View>

          <TouchableOpacity onPress={goToProfile}>
            <LinearGradient
              colors={["#4b6cb7", "#182848"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.profileBtn}
            >
              <Text style={styles.profileBtnText}>👥 View Full Profile</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  card: {
    width: 300,
    padding: 20,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },
  closeBtn: { position: "absolute", top: 10, right: 15 },
  avatar: { width: 90, height: 90, borderRadius: 45, marginBottom: 10 },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3b7dceff",
    textAlign: "center",
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
    justifyContent: "center",
  },
  skillChip: {
    backgroundColor: "#e6f0ff",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    margin: 5,
  },
  skillText: { fontSize: 14, color: "#007BFF" },
  noSkillsText: { fontSize: 14, color: "#007BFF" },
  profileBtn: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 25,
  },
  profileBtnText: { color: "#fff", fontWeight: "bold" },
});