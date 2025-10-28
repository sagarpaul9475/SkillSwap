import { useUser } from '@clerk/clerk-expo';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ProfileMenu from '../../components/ProfileMenu';
import Footer from '../../components/footer';
import apiClient from '../../config/apiClient';
import type { RootStackParamList } from '../../navigation/AppNavigator'; // Adjust path if needed
import { requestCallPermissions } from '../../utils/permissions';

type Session = {
  _id: string;
  skill: string;
  dateTime: string;
  teacher?: { name?: string };
  learner?: { name?: string };
};

export default function MySessions() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState<'learning' | 'teaching'>('learning');
  const [learningSessions, setLearningSessions] = useState<Session[]>([]);
  const [teachingSessions, setTeachingSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  // CONVERTED: Use the useNavigation hook
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  // --- [UNCHANGED] ---
  // The useEffect and fetchAllSessions logic remains the same.
  useEffect(() => {
    // Note: It's often better to sync the mongoId to Clerk's `privateMetadata`
    // for security, but publicMetadata works.
    if (user?.publicMetadata?.mongoId) {
      fetchAllSessions(user.publicMetadata.mongoId as string);
    }
  }, [user]);

  const fetchAllSessions = async (mongoUserId: string) => {
    setLoading(true);
    try {
      const [learningRes, teachingRes] = await Promise.all([
        apiClient.get(`/sessions/subscribed-by-mongo/${mongoUserId}`),
        apiClient.get(`/sessions/teaching/${mongoUserId}`),
      ]);

      setLearningSessions(
        Array.isArray(learningRes.data)
          ? learningRes.data.sort((a: Session, b: Session) => +new Date(b.dateTime) - +new Date(a.dateTime))
          : []
      );
      setTeachingSessions(
        Array.isArray(teachingRes.data)
          ? teachingRes.data.sort((a: Session, b: Session) => +new Date(b.dateTime) - +new Date(a.dateTime))
          : []
      );
    } catch (error) {
      console.error('❌ Failed to load sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  // CONVERTED: Updated navigation logic
 const handleJoinMeeting = async (session: Session) => { // Make the function async
  if (!user) {
    Alert.alert('Error', 'You must be signed in to join a session.');
    return;
  }

  if (new Date() >= new Date(session.dateTime)) {
    // ---- START: ADDED PERMISSION LOGIC ----
    const permissionsGranted = await requestCallPermissions();
    if (!permissionsGranted) {
      Alert.alert(
        'Permissions Required',
        'Camera and Microphone access are required for video calls. Please enable them in your device settings.'
      );
      return; // Stop execution if permissions are not granted
    }
    // ---- END: ADDED PERMISSION LOGIC ----

    // Navigate to the 'Video' screen with parameters
    navigation.navigate('Video', {
      sessionId: session._id,
      userId: user.id,
      userName: user.firstName || user.username || 'User',
    });
  } else {
    Alert.alert('Not Yet', 'The meeting has not started yet. Please wait.');
  }
};

  // --- [UNCHANGED] ---
  // The renderSessionItem function remains the same.
  const renderSessionItem = ({ item }: { item: Session }) => {
    const participant =
      activeTab === 'learning'
        ? `Teacher: ${item.teacher?.name || 'N/A'}`
        : `Student: ${item.learner?.name || 'N/A'}`;

    return (
      <View style={styles.sessionBox}>
        <Text style={styles.sessionSkillText}>{item.skill}</Text>
        <Text style={styles.sessionDetailText}>
          {new Date(item.dateTime).toLocaleString()}
        </Text>
        <Text style={styles.sessionDetailText}>{participant}</Text>
        <TouchableOpacity
          style={styles.joinButton}
          onPress={() => handleJoinMeeting(item)}
        >
          <Text style={styles.joinButtonText}>
            {activeTab === 'learning' ? '🚀 Join Meeting' : '👥 Start Teaching'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#0056ff" />
      </View>
    );
  }

  const sessions = activeTab === 'learning' ? learningSessions : teachingSessions;
  const emptyMessage =
    activeTab === 'learning'
      ? 'No learning sessions yet. Book one to get started!'
      : 'No teaching sessions booked yet.';

  return (
    <View style={styles.container}>
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => navigation.navigate('Welcome')}>
          <Image
            source={require('../../assets/images/skillSwap.png')}
            style={styles.logo}
          />
          <Text style={styles.title}>SkillSwap</Text>
        </TouchableOpacity>
        <ProfileMenu />
      </View>
      <View style={styles.separator} />

      <FlatList
        data={sessions}
        renderItem={renderSessionItem}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <Text style={styles.headerText}>📘 My Sessions</Text>
            </View>
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'learning' && styles.activeTab]}
                onPress={() => setActiveTab('learning')}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 'learning' && styles.activeTabText,
                  ]}
                >
                  My Learning ({learningSessions.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'teaching' && styles.activeTab]}
                onPress={() => setActiveTab('teaching')}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 'teaching' && styles.activeTabText,
                  ]}
                >
                  My Teaching ({teachingSessions.length})
                </Text>
              </TouchableOpacity>
            </View>
          </>
        }
        ListFooterComponent={
          <View style={styles.footerWrapper}>
            <View style={styles.footerContainer}>
              <View style={styles.floatingIcon}>
                <Image
                  source={require('../../assets/images/skillSwap.png')}
                  style={styles.iconImage}
                />
              </View>
              <Footer />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptySessionBox}>
            <Text style={styles.sessionText}>{emptyMessage}</Text>
          </View>
        }
        contentContainerStyle={{ flexGrow: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  navbar: {
    flexDirection: 'row',
    marginTop: 50,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    backgroundColor: '#f0f4f8',
  },
  separator: { height: 1, backgroundColor: '#e0e0e0' },
  logo: { top: 10, width: 40, height: 40, resizeMode: 'contain' },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3b7dceff',
    position: 'relative',
    left: 45,
    bottom: 25,
  },
  header: { marginBottom: 20, marginTop: 10, paddingHorizontal: 20 },
  headerText: { fontSize: 24, fontWeight: 'bold', color: '#0056ff' },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 5,
    marginBottom: 20,
    elevation: 3,
    marginHorizontal: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeTab: { backgroundColor: '#0056ff' },
  tabText: { fontSize: 16, color: '#333', fontWeight: '600' },
  activeTabText: { color: '#fff' },
  sessionBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 15,
    borderLeftWidth: 5,
    borderLeftColor: '#0056ff',
    marginHorizontal: 20,
  },
  sessionSkillText: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  sessionDetailText: { fontSize: 14, color: '#666', marginBottom: 4 },
  joinButton: {
    marginTop: 15,
    backgroundColor: '#28a745',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  joinButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footerWrapper: { flex: 1, justifyContent: 'flex-end' },
  footerContainer: { bottom: 10 },
  floatingIcon: {
    backgroundColor: '#f1f1f1',
    padding: 10,
    borderRadius: 30,
    elevation: 5,
    alignSelf: 'flex-start',
    marginLeft: 20,
    top: 220,
  },
  iconImage: { width: 24, height: 24 },
  emptySessionBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  sessionText: { fontSize: 16, fontWeight: '500', color: '#555', textAlign: 'center' },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f1f1f1',
  },
});
