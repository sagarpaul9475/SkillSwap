// components/types.tsx

// --- USER TYPE ---
// This type is still used for handling user data from your API.
export type User = {
  _id: string;
  name: string;
  clerkId: string;
  email: string;
  image: string;
  skills: string[];
  totalCredits?: number;
};

// --- NAVIGATION TYPES REMOVED ---
// RootStackParamList and AppNavigationProp are no longer needed
// after switching to Expo Router's useRouter and useLocalSearchParams hooks.