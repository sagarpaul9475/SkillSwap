import React, { useEffect, useState, useCallback } from "react";
import {
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useUser, useAuth } from "@clerk/clerk-expo";
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import ProfileMenu from "../../components/ProfileMenu";
import Footer from "../../components/footer";
import { RootStackParamList } from "../../navigation/AppNavigator";

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Welcome"
>;


export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { isSignedIn, isLoaded } = useAuth();
  const [background, setBackground] = useState("#b7d5f5ff");

  /** 🔹 Navigation */
  const handleGetStarted = useCallback(() => {
    if (!isLoaded) return;
    navigation.navigate(isSignedIn ? "Dashboard" : "Login");
  }, [isLoaded, isSignedIn, navigation]);

  const handleWelcome = useCallback(() => {
    navigation.navigate("Welcome");
  }, [navigation]);

  const handleOpenLink = useCallback(async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (err) {
      console.error("Failed to open link:", err);
    }
  }, []);

  return (
    <LinearGradient
      colors={["#f9fafb", background]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.background}
    >
      <View style={styles.container}>
        {/* 🔹 Navbar */}
        <View style={styles.navbar}>
          <Image
            source={require("../../assets/images/skillSwap.png")}
            style={styles.logo}
          />
          <TouchableOpacity onPress={handleWelcome}>
            <Text style={styles.brandTitle}>SkillSwap</Text>
          </TouchableOpacity>
          <ProfileMenu />
        </View>

        <View style={styles.separator} />

        {/* 🔹 Tagline */}
        <View style={styles.tagline}>
          <Text style={styles.taglineText}>Trade Skills</Text>
          <Text style={styles.taglineText}>Not Bills</Text>
        </View>

        {/* 🔹 Main Content */}
        <View style={styles.content}>
          <Text style={styles.title}>SkillSwap</Text>
          <Text style={styles.subtitle}>
            Where talent meets opportunity — exchange skills, build dreams, and
            grow together.
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleGetStarted}>
              <Text style={styles.primaryText}>Get Started</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn}>
              <Text style={styles.secondaryText}>Learn More</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 🔹 Floating Icon */}
        <TouchableOpacity
          style={styles.floatingIcon}
          onPress={() => handleOpenLink("https://skillswap.company/")}
        >
          <Image
            source={require("../../assets/images/skillSwap.png")}
            style={styles.iconImage}
          />
        </TouchableOpacity>

        {/* 🔹 Footer */}
        <View style={styles.footer}>
          <Footer />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  navbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#3b7dce",
    marginLeft: -90,
  },
  separator: {
    height: 1,
    backgroundColor: "#aeadad",
    marginVertical: 15,
  },
  tagline: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 120,
  },
  taglineText: {
    fontSize: 50,
    fontWeight: "500",
    color: "#063d7c",
  },
  content: {
    flex: 5,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  buttonContainer: {
    marginTop: 30,
    width: "100%",
    alignItems: "center",
  },
  primaryBtn: {
    backgroundColor: "#007BFF",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    marginBottom: 15,
    width: "80%",
  },
  primaryText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    fontWeight: "bold",
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: "#007BFF",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    width: "80%",
  },
  secondaryText: {
    color: "#007BFF",
    fontSize: 16,
    textAlign: "center",
    fontWeight: "bold",
  },
  floatingIcon: {
    position: "absolute",
    bottom: 50,
    left: 20,
    backgroundColor: "#f1f1f1",
    padding: 10,
    borderRadius: 30,
    elevation: 5,
  },
  iconImage: {
    width: 24,
    height: 24,
  },
  footer: {
    marginBottom: 30,
  },
});
