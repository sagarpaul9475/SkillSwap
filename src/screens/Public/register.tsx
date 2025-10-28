import { useOAuth, useSignUp } from "@clerk/clerk-expo";
import { OAuthStrategy } from "@clerk/types";
import { AntDesign } from "@expo/vector-icons";
import React, { JSX, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import Spinner from "react-native-loading-spinner-overlay";
// CONVERTED: Use react-native-linear-gradient
import LinearGradient from "react-native-linear-gradient";

import ProfileMenu from "../../components/ProfileMenu";
import Footer from "../../components/footer";

// REMOVED: WebBrowser.maybeCompleteAuthSession(); is an Expo-specific call.
// Clerk's provider setup in a bare project handles the OAuth redirect.

const socialProviders: { name: string; strategy: OAuthStrategy; icon: JSX.Element }[] = [
  { name: "GitHub", strategy: "oauth_github", icon: <AntDesign name="github" size={24} color="black" /> },
  { name: "Google", strategy: "oauth_google", icon: <AntDesign name="google" size={24} color="#DB4437" /> },
];

// REFACTORED: Create a dedicated component for social buttons to correctly use the useOAuth hook.
const SocialButton = ({
  strategy,
  name,
  icon,
  setLoading,
}: {
  strategy: OAuthStrategy;
  name: string;
  icon: JSX.Element;
  setLoading: (loading: boolean) => void;
}) => {
  // This hook is now called correctly at the top level of a component.
  const { startOAuthFlow } = useOAuth({ strategy });

  const handlePress = async () => {
    setLoading(true);
    try {
      const { createdSessionId, setActive } = await startOAuthFlow();
      if (createdSessionId && setActive) {
        // Set the active session to complete the sign-in
        await setActive({ session: createdSessionId });
      }
    } catch (err) {
      console.error(`${strategy} OAuth error:`, err);
      Alert.alert("Error", `${strategy} sign-in failed. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity style={styles.socialButton} onPress={handlePress}>
      <View style={styles.icon}>{icon}</View>
      <Text style={styles.socialText}>Continue with {name}</Text>
    </TouchableOpacity>
  );
};

const Register = () => {
  const { isLoaded, signUp, setActive } = useSignUp();
  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  // --- [UNCHANGED] ---
  // The onSignUpPress and onPressVerify functions remain the same.
  const onSignUpPress = async () => {
    if (!isLoaded) return;
    setLoading(true);
    try {
      await signUp.create({ emailAddress, password });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.errors?.[0]?.message ?? "Sign-up failed");
    } finally {
      setLoading(false);
    }
  };

  const onPressVerify = async () => {
    if (!isLoaded) return;
    setLoading(true);
    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({ code });
      await setActive({ session: completeSignUp.createdSessionId });
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.errors?.[0]?.message ?? "Verification failed");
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
        {/* REMOVED: <Stack.Screen ... /> is for Expo Router.
            Configure screen options in your React Navigation StackNavigator file. */}
        <Spinner visible={loading} />

        <View style={styles.navbar}>
          <Image source={require("../../assets/images/skillSwap.png")} style={styles.logo} />
          <ProfileMenu />
        </View>

        {!pendingVerification ? (
          <View style={styles.main}>
            <Text style={styles.title}>Sign in to SkillSwap</Text>
            {/* ... other JSX for inputs and buttons remains the same ... */}
            <TouchableOpacity style={styles.primaryButton} onPress={onSignUpPress}>
              <Text style={styles.primaryButtonText}>Sign up</Text>
            </TouchableOpacity>

            <Text style={styles.orText}>OR</Text>

            {/* REFACTORED: Map to the new SocialButton component */}
            {socialProviders.map((p) => (
              <SocialButton
                key={p.strategy}
                strategy={p.strategy}
                name={p.name}
                icon={p.icon}
                setLoading={setLoading}
              />
            ))}
          </View>
        ) : (
          <>
            <Text style={styles.title}>Verify Email</Text>
            <TextInput
              value={code}
              placeholder="Verification code"
              style={styles.inputField}
              onChangeText={setCode}
            />
            <TouchableOpacity style={styles.primaryButton} onPress={onPressVerify}>
              <Text style={styles.primaryButtonText}>Verify Email</Text>
            </TouchableOpacity>
          </>
        )}
        <TouchableOpacity style={styles.floatingIcon}>
                <Image source={require("../../assets/images/skillSwap.png")} style={styles.iconImage} />
      </TouchableOpacity>
      <View style={styles.footer}>
        <Footer />
      </View>
      </View>
    </LinearGradient>
  );
};


const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20},
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 4 },
  subtitle: { fontSize: 14, textAlign: "center", marginBottom: 16, color: "#666" },
  background:{
    flex:1
  },
  main:{
    top:22
  },
  navbar: {
    flexDirection: "row",
    position:"relative",
    bottom:0,
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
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
  floatingIcon: {
    position: "absolute",
    bottom: 40,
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
  footer:{
    top:30
  }
});

export default Register;