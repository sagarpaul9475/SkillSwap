// src/navigation/AppNavigator.tsx
import { useAuth } from "@clerk/clerk-expo";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import React from "react";

// Import all your screen components
import HomeScreen from "../screens/Auth/welcome";
import DashBoard from "../screens/Public/dashboard";
import Login from "../screens/Public/login";
import MySessions from "../screens/Public/mySessions";
import Payment from "../screens/Public/Payment";
import ProfileScreen from "../screens/Public/ProfileScreen";
import ProfileDashboard from "../screens/Public/profile";
import RedeemCredits from "../screens/Public/reedemCredits";
import Register from "../screens/Public/register";
import Video from "../screens/Public/video";
import StartPage from "../screens/StartPage"; // A loading screen

// 1. DEFINE THE TYPE FOR ALL SCREENS (as you did before)
export type RootStackParamList = {
  Welcome: undefined;
  Dashboard: undefined;
  Login: undefined;
  Register: undefined;
  Video: { sessionId: string; userId: string; userName: string };
  Profile: { userId: string };
  MySessions: undefined;
  ProfileDashboard: undefined;
  RedeemCredits: undefined;
  Payment: undefined;
};

// 2. CREATE THE NAVIGATOR WITH THE TYPE
const Stack = createStackNavigator<RootStackParamList>();

// 3. CREATE THE MAIN NAVIGATOR COMPONENT
export function AppNavigator() {
  const { isLoaded, isSignedIn } = useAuth();

  // Show a loading screen while Clerk is initializing
  if (!isLoaded) {
    return <StartPage />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        // Set an initial route for the unauthenticated state
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false, // Hides the header globally
        }}
      >
        {isSignedIn ? (
          // --- Screens available only when SIGNED IN ---
          <Stack.Group>
            <Stack.Screen name="Dashboard" component={DashBoard} />
            <Stack.Screen name="Welcome" component={HomeScreen} />
            <Stack.Screen name="MySessions" component={MySessions} />
            <Stack.Screen name="ProfileDashboard" component={ProfileDashboard} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Video" component={Video} />
            <Stack.Screen name="RedeemCredits" component={RedeemCredits} />
            <Stack.Screen name="Payment" component={Payment} />
          </Stack.Group>
        ) : (
          // --- Screens available only when SIGNED OUT ---
          <Stack.Group>
            <Stack.Screen name="Welcome" component={HomeScreen} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Register" component={Register} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}