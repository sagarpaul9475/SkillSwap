// screens/DashBoard.tsx
import React, { useEffect, useMemo, useState, useCallback, JSX } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "@react-native-community/blur";
import LinearGradient from "react-native-linear-gradient";

import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { useUser } from "@clerk/clerk-expo";


import Footer from "../../components/footer";
import ProfileMenu from "../../components/ProfileMenu";
import {
  AfternoonScene,
  EveningScene,
  MorningScene,
  NightScene,
} from "../../components/Scenes";
import TreeCounter from "../../components/TreeCounter";
import { User } from "../../components/types";
import UserProfileModal from "../../components/UserProfileModal";
import UserSection from "../../components/UserSection";
import { RootStackParamList } from "../../navigation/AppNavigator";

type DashBoardNavProp = NativeStackNavigationProp<
  RootStackParamList,
  "Dashboard"
>;

export default function DashBoard() {
  const navigation = useNavigation<DashBoardNavProp>();
  const { user } = useUser();

  const [greeting, setGreeting] = useState("");
  const [background, setBackground] = useState("#fff");
  const [SceneComponent, setSceneComponent] = useState<JSX.Element | null>(null);

  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [search, setSearch] = useState("");
  const [showAllUsers, setShowAllUsers] = useState(false);

  const loggedInUserClerkId = user?.id;

  /** 🔹 Go to welcome screen */
  const handleWelcome = useCallback(() => {
    navigation.navigate("Welcome");
  }, [navigation]);

  /** 🔹 Init greeting + background scene */
  useEffect(() => {
    const hours = new Date().getHours();
    if (hours >= 5 && hours < 12) {
      setGreeting("Good Morning ☀️");
      setBackground("#ecf5b7");
      setSceneComponent(<MorningScene />);
    } else if (hours >= 12 && hours < 17) {
      setGreeting("Good Afternoon 🌤️");
      setBackground("#ffd27e");
      setSceneComponent(<AfternoonScene />);
    } else if (hours >= 17 && hours < 20) {
      setGreeting("Good Evening 🌇");
      setBackground("#edb7f5");
      setSceneComponent(<EveningScene />);
    } else {
      setGreeting("Good Night 🌙");
      setBackground("#b7d5f5");
      setSceneComponent(<NightScene />);
    }

    /** 🔹 Fetch Users */
    const fetchUsers = async () => {
      try {
        const res = await fetch(`https://skillswap.company/api/users/all`);
        const data = await res.json();

        const formatted: User[] = data.users.map((u: any) => ({
          _id: u._id,
          id: u.id,
          name: u.name,
          image:
            u.profilePic ||
            "https://cdn-icons-png.flaticon.com/512/847/847969.png",
          skills: u.skills || ["No skills added"],
          clerkId: u.clerkId || u.id,
        }));

        setAllUsers(formatted);
      } catch (err) {
        console.error("Failed to fetch users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  /** 🔹 Filter out logged-in user */
  const filteredUsers = useMemo(
    () =>
      allUsers.filter(
        (u) => !(u.clerkId && loggedInUserClerkId && u.clerkId === loggedInUserClerkId)
      ),
    [allUsers, loggedInUserClerkId]
  );

  /** 🔹 Search + Show All logic */
  const displayUsers = useMemo(() => {
    const searchFiltered = filteredUsers.filter(
      (u) =>
        (u.name && u.name.toLowerCase().includes(search.toLowerCase())) ||
        u.skills?.some((s) => s.toLowerCase().includes(search.toLowerCase()))
    );

    if (search.trim()) return searchFiltered;
    return showAllUsers ? searchFiltered : searchFiltered.slice(0, 6);
  }, [filteredUsers, search, showAllUsers]);

  return (
    <View style={styles.container}>
      {/* Background gradient + scene */}
      <LinearGradient
        colors={["#f9fafb", background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.sceneOverlay}>{SceneComponent}</View>

      <View style={styles.content}>
        {/* 🔹 Navbar */}
        <View style={styles.navbar}>
          <TouchableOpacity onPress={handleWelcome} style={styles.logoWrapper}>
            <Image
              source={require("../../assets/images/skillSwap.png")}
              style={styles.logo}
            />
            <Text style={styles.title}>SkillSwap</Text>
          </TouchableOpacity>
          <ProfileMenu />
        </View>
        <View style={styles.separator} />

        {/* 🔹 Greeting Banner */}
        <LinearGradient
          colors={["#d8e6ff", "#c5c3f3"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <Text style={styles.bannerText}>
            {greeting}, {user?.fullName || "Guest"}
          </Text>
        </LinearGradient>

        {/* 🔹 Search Bar */}
        <View style={styles.searchWrapper}>
          <LinearGradient
          colors={["#3b82f6", "#8b5cf6", "#ec4899"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.searchGlow}
        />
        <BlurView blurType="light" blurAmount={20} style={styles.searchContainer}>
          <Feather name="search" size={20} color="#2563eb" style={{ marginRight: 10 , left:10 }} />
          <TextInput
          placeholder="Dive into your Skills"
          placeholderTextColor="#60a5fa"
          value={search}
          onChangeText={(text) => {
            setSearch(text);
            if (text.trim()) setShowAllUsers(false);
          }}
          style={styles.searchInput}
        />
        </BlurView>
      </View>


        {/* 🔹 User Section */}
        <ScrollView showsVerticalScrollIndicator={false}>
          {loading ? (
            <ActivityIndicator size="large" color="#007BFF" />
          ) : (
            <UserSection
              title="Popular Users"
              users={displayUsers}
              onSeeAll={() => setShowAllUsers(!showAllUsers)}
              onUserPress={(u) => setSelectedUser(u)}
            />
          )}
        </ScrollView>

        <TreeCounter />

        {/* Floating Icon */}
        <View style={styles.floatingIcon}>
          <Image
            source={require("../../assets/images/skillSwap.png")}
            style={styles.iconImage}
          />
        </View>

        <View style={styles.footer}>
          <Footer />
        </View>
      </View>

      {/* 🔹 User Modal */}
      {selectedUser && selectedUser.clerkId && (
        <UserProfileModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  sceneOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    opacity: 2,
  },
  content: { flex: 1 },
  navbar: {
    flexDirection: "row",
    marginTop: 50,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  logoWrapper: { flexDirection: "row", alignItems: "center" },
  logo: { width: 40, height: 40, resizeMode: "contain", marginRight: 8 },
  title: { fontSize: 20, fontWeight: "bold", color: "#3b7dce" },
  separator: { height: 1, backgroundColor: "#aeadad", marginVertical: 8 },
  banner: {
    padding: 20,
    marginHorizontal: 10,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 20,
    elevation: 4,
  },
  bannerText: { fontSize: 20, fontWeight: "bold", color: "#a90060" },
  searchWrapper: { alignItems: "center", marginTop: 20, marginBottom: 10 },
  searchGlow: {
  position: "absolute",
  width: "90%",
  height: 55,
  borderRadius: 30,
  opacity: 0.35,
  overflow: "hidden", // ensures gradient respects rounding
},

  searchContainer: {
  flexDirection: "row",
  alignItems: "center",
  borderRadius: 30,
  paddingHorizontal: 15,
  width: "90%",
  height: 55,
  overflow: "hidden",
  backgroundColor: "rgba(255,255,255,0.85)",
},


  searchInput: { flex: 1, fontSize: 16, fontWeight: "500", color: "#1e40af" , left:10 },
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
  footer: { marginBottom: 10 },
});
