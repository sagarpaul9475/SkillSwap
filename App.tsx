// App.tsx (your main entry point)
import { ClerkProvider } from "@clerk/clerk-expo";
import React from "react";
import EncryptedStorage from "react-native-encrypted-storage";
import { AppNavigator } from "./src/navigation/AppNavigator"; // Adjust path if needed

// Clerk publishable key
const CLERK_PUBLISHABLE_KEY = "pk_test_cHJvdWQtYnJlYW0tMzguY2xlcmsuYWNjb3VudHMuZGV2JA";

// Secure token cache
const tokenCache = {
  async getToken(key: string) {
    try {
      return await EncryptedStorage.getItem(key);
    } catch (err) {
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      await EncryptedStorage.setItem(key, value);
    } catch (err) {
      // Handle error
    }
  },
};

export default function App() {
  if (!CLERK_PUBLISHABLE_KEY) {
    throw new Error("Missing Clerk Publishable Key in App.tsx");
  }

  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      tokenCache={tokenCache}
    >
      <AppNavigator />
    </ClerkProvider>
  );
}