// src/screens/Public/login.tsx

import { useOAuth, useSignIn } from "@clerk/clerk-expo";
import { AntDesign } from "@expo/vector-icons";
import LinearGradient from "react-native-linear-gradient";
import React, { JSX, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Spinner from "react-native-loading-spinner-overlay";
import ProfileMenu from "../../components/ProfileMenu";
import Footer from "../../components/footer";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import type { OAuthStrategy } from "@clerk/types";
const { Alert } = require("react-native");

type LoginNavProp = NativeStackNavigationProp<RootStackParamList, "Login">;

const socialProviders: { name: string; strategy: OAuthStrategy; icon: JSX.Element }[] = [
  { name: "GitHub", strategy: "oauth_github", icon: <AntDesign name="github" size={24} color="black" /> },
  { name: "Google", strategy: "oauth_google", icon: <AntDesign name="google" size={24} color="#DB4437" /> },
];

const Login = () => {
  const { signIn, setActive, isLoaded } = useSignIn();
  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<LoginNavProp>();

  // ✅ CORRECT: Call useOAuth hooks at the top level of the component
  const githubOAuth = useOAuth({ strategy: "oauth_github" });
  const googleOAuth = useOAuth({ strategy: "oauth_google" });
  
  // Create a map to easily access the correct startOAuthFlow function
  const oauthStrategies = {
    oauth_github: githubOAuth.startOAuthFlow,
    oauth_google: googleOAuth.startOAuthFlow,
  };

const onOAuthPress = async (strategy: OAuthStrategy) => {
  // ✅ FIX: Use a type assertion to tell TypeScript that strategy is a valid key
  const startOAuthFlow = oauthStrategies[strategy as keyof typeof oauthStrategies];

  if (!startOAuthFlow) {
    console.error(`No OAuth flow found for strategy: ${strategy}`);
    return;
  }

  setLoading(true);
  try {
    const { createdSessionId, setActive: setOAuthActive } = await startOAuthFlow();
    if (createdSessionId && typeof setOAuthActive === "function") {
      await setOAuthActive({ session: createdSessionId });
      navigation.navigate("Dashboard");
    }
  } catch (err) {
    console.error(`${strategy} OAuth error:`, err);
    alert(`${strategy} sign-in failed`);
  } finally {
    setLoading(false);
  }
};

  const onSignInPress = async () => {
    if (!isLoaded) return;
    setLoading(true);
    try {
      const completeSignIn = await signIn.create({
        identifier: emailAddress,
        password,
      });
      await setActive({ session: completeSignIn.createdSessionId });
      navigation.navigate("Dashboard");
    } catch (err) {
      console.error(err);
      if (
        typeof err === "object" &&
        err !== null &&
        "errors" in err &&
        Array.isArray((err as any).errors)
      ) {
        alert((err as any).errors[0]?.message || "Sign-in failed");
      } else {
        alert("Sign-in failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#f9fafb", "#b7d5f5ff"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.background}
    >
      <View style={styles.container}>
        <Spinner visible={loading} />
        <View style={styles.navbar}>
          <Image
            source={require("../../assets/images/skillSwap.png")}
            style={styles.logo}
          />
          <ProfileMenu />
        </View>
        <View style={styles.main}>
          <Text style={styles.title}>Log in to SkillSwap</Text>
          <Text style={styles.subtitle}>
            Welcome back! Please log in to continue
          </Text>
          <TextInput
            autoCapitalize="none"
            placeholder="Email address"
            value={emailAddress}
            onChangeText={setEmailAddress}
            style={styles.inputField}
            editable={!loading}
          />
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.inputField}
            editable={!loading}
          />
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={onSignInPress}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>Login</Text>
          </TouchableOpacity>
          <Text style={styles.orText}>OR</Text>
          {socialProviders.map((p) => (
            <TouchableOpacity
              key={p.strategy}
              style={styles.socialButton}
              onPress={() => onOAuthPress(p.strategy)} // ✅ Pass the strategy to the new handler
            >
              <View style={styles.icon}>{p.icon}</View>
              <Text style={styles.socialText}>Continue with {p.name}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={{ marginTop: 15, alignItems: "center" }}
            onPress={() => navigation.navigate("Register")}
          >
            <Text style={{ color: "#6c47ff" }}>Create Account</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.floatingIcon}>
          <Image
            source={require("../../assets/images/skillSwap.png")}
            style={styles.iconImage}
          />
        </TouchableOpacity>
        <View style={styles.footer}>
          <Footer />
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 4 },
  subtitle: { fontSize: 14, textAlign: "center", marginBottom: 16, color: "#666" },
  background: { flex: 1 },
  navbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  main: { marginTop: 40 },
  logo: { width: 40, height: 40, resizeMode: "contain" },
  inputField: {
    marginVertical: 6,
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
  },
  primaryButton: {
    backgroundColor: "#007BFF",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  primaryButtonText: { color: "#fff", fontWeight: "bold" },
  orText: { textAlign: "center", color: "#888", marginVertical: 10 },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#ccc",
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginVertical: 5,
    backgroundColor: "#fff",
  },
  icon: { marginRight: 10 },
  socialText: { fontSize: 16 },
  floatingIcon: {
    position: "absolute",
    bottom: 30,
    left: 20,
    backgroundColor: "#f1f1f1",
    padding: 10,
    borderRadius: 30,
    elevation: 5,
  },
  iconImage: { width: 24, height: 24 },
  footer: { marginTop: 20 },
});

function alert(message: string) {
    try {
        Alert.alert("SkillSwap", message);
    } catch {
        console.warn("Alert:", message);
    }
}

export default Login;