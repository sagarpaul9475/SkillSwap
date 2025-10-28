import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { ZegoUIKitPrebuiltCall, ONE_ON_ONE_VIDEO_CALL_CONFIG } from '@zegocloud/zego-uikit-prebuilt-call-rn';
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { requestCallPermissions } from '../../utils/permissions'; // Make sure this path is correct

type VideoScreenRouteProp = RouteProp<RootStackParamList, 'Video'>;

export default function Video() {
    const route = useRoute<VideoScreenRouteProp>();
    const navigation = useNavigation();
    const { sessionId, userId, userName } = route.params;

    // State to ensure we don't render Zego component before permissions are granted
    const [hasPermissions, setHasPermissions] = useState(false);

    // Your ZegoCloud Credentials
    const yourAppID = 1230242373;
    const yourAppSign = '7628a5e407c525225a442673da595218';

    // --- NEW PERMISSION LOGIC ---
    useEffect(() => {
        const checkPermissions = async () => {
            const granted = await requestCallPermissions();
            if (granted) {
                setHasPermissions(true);
            } else {
                // If permissions are not granted, show an alert and go back
                Alert.alert(
                    'Permissions Required',
                    'Camera and Microphone access are required for video calls.',
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            }
        };

        checkPermissions();
    }, [navigation]);

    // Show a loading indicator until permissions are checked and granted
    if (!hasPermissions) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    // --- RENDER ZEGOCLOUD COMPONENT ONLY AFTER PERMISSIONS ARE GRANTED ---
    return (
        <View style={styles.container}>
            <ZegoUIKitPrebuiltCall
                appID={yourAppID}
                appSign={yourAppSign}
                userID={userId}
                userName={userName}
                callID={sessionId}
                config={{
                    ...ONE_ON_ONE_VIDEO_CALL_CONFIG,
                    onHangUp: () => {
                        navigation.goBack();
                    },
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});