import { useAuth, useUser } from "@clerk/clerk-expo";
// CONVERTED: Import React Navigation hooks
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React from "react";
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
// Import your central navigation types for type safety
import type { RootStackParamList } from "../navigation/AppNavigator";

// CONVERTED: Route names must now match the screen names in your StackNavigator.
// They are no longer file paths.
const MENU_ITEMS = [
  { label: "Dashboard", route: "Dashboard" },
  { label: "ProfileDashboard", route: "ProfileDashboard" },
  { label: "Home", route: "Welcome" },
  { label: "MySessions", route: "MySessions" },
  { label: "RedeemCredits", route: "RedeemCredits" },
];

export default function ProfileMenu() {
  const [visible, setVisible] = React.useState(false);
  // CONVERTED: Use the useNavigation hook
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { signOut } = useAuth();
  const { user } = useUser();

  const open = () => setVisible(true);
  const close = () => setVisible(false);

  // CONVERTED: Use navigation.navigate for navigation
  const onPressItem = (route?: string) => {
    close();
    if (route) {
      // The `as any` is used here because the string might not perfectly match the typed keys,
      // but we trust our MENU_ITEMS array.
      navigation.navigate(route as any);
    }
  };

  // CONVERTED: Use navigation.replace after logging out
  const onLogout = async () => {
    close();
    try {
      await signOut();
      // Replace the entire stack with the Login screen
      navigation.navigate("Login");
    } catch (err) {
      console.error("Logout error", err);
    }
  };

   return (
    <>
      {/* Avatar / button that opens the menu */}
      <TouchableOpacity onPress={open} style={styles.touchable}>
        <Image
          source={{
            uri:
              user?.imageUrl ||
              "https://cdn-icons-png.flaticon.com/512/847/847969.png", // fallback avatar
          }}
          style={styles.avatar}
        />
      </TouchableOpacity>

      {/* Modal menu */}
      <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={styles.overlay} onPress={close}>
          <View style={styles.menuContainer}>
            {MENU_ITEMS.map((m) => (
              <TouchableOpacity
                key={m.label}
                style={styles.menuItem}
                onPress={() => onPressItem(m.route)}
              >
                <Text style={styles.menuText}>{m.label}</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.separator} />

            <TouchableOpacity style={styles.menuItem} onPress={onLogout}>
              <Text style={[styles.menuText, styles.logoutText]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  touchable: { paddingHorizontal: 6, paddingVertical: 4 },
  avatar: { width: 36, height: 36, borderRadius: 18 },

  overlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "flex-start",
    alignItems: "flex-end",
  },

  menuContainer: {
    marginTop: 80,
    marginRight: 10,
    width: 200,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 6,
  },

  menuItem: { paddingVertical: 10, paddingHorizontal: 8 },
  menuText: { fontSize: 16, color: "#222" },
  separator: { height: 1, backgroundColor: "#eee", marginVertical: 6 },
  logoutText: { color: "red" },
});