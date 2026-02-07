import { StyleSheet, View, TouchableOpacity, Alert } from 'react-native';
import { useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useFocusEffect } from 'expo-router';

import TheamedView from '../../components/TheamedView';
import TheamedText from '../../components/TheamedText';
import ThemedUiBox from '../../components/ThemedUiBox';
import ThemedActivityIndicator from '../../components/TheamedActivatyIndicator';
import { ListItem, ListView } from '../../components/ListView';
import { Colors as colors } from '../../constants/colours.js';
import { getValidAccessToken } from '../../functions/getValidToken.js';

const Settings = () => {
    const router = useRouter();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [loading, setLoading] = useState(true);

    // Fetch user data
    const fetchUser = useCallback(async () => {
        try {
            setLoading(true);

            const token = await getValidAccessToken();
            if (!token) {
                setLoading(false);
                return;
            }
            const response = await fetch(
                'https://api.kamrantailor.com/v1/auth/me',
                {
                    method: 'GET',
                    headers: {
                        authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();
            if (response.ok) {
                setFirstName(data.firstName || "");
                setLastName(data.lastName || "");
            }
        } catch (error) {
            console.error('Error fetching user:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Run fetch every time the screen is focused
    useFocusEffect(
        useCallback(() => {
            fetchUser();
        }, [fetchUser])
    );

    const logoutUser = async () => {
        try {
            await AsyncStorage.clear();
            router.replace('/');
        } catch (e) {
            Alert.alert('Failed to Logout');
        }
    };

    const deleteUser = async () => {
        try {
            console.log("Attempting to delete user...");
            const storedId = await AsyncStorage.getItem('userId');
            const storedAccessToken = await AsyncStorage.getItem('accessToken');
            const token = await getValidAccessToken();

            if (!storedId || !storedAccessToken) {
                Alert.alert("Not logged in");
                return;
            }

            const response = await fetch(`https://api.kamrantailor.com/v1/auth/me`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'authorization': `Bearer ${token}`,
                },
            });
            
            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                Alert.alert("Failed to delete account", data.error || "");
            } else {
                await AsyncStorage.clear();
                router.replace('/');
            }
        } catch (e) {
            Alert.alert("Failed to delete account");
        }
    };

    if (loading) {
        return (
            <TheamedView>
                <ThemedActivityIndicator />
            </TheamedView>
        );
    }

    return (
        <TheamedView>
            {/* Banner */}
            <ThemedUiBox style={[styles.box, styles.initialsContainer]}>
                <View style={styles.initialsCircle}>
                    <TheamedText style={styles.initialsText}>
                        {firstName.charAt(0)}{lastName.charAt(0)}
                    </TheamedText>
                </View>
                <View style={styles.nameContainer}>
                    <TheamedText style={styles.nameText}>{firstName} {lastName}</TheamedText>
                    <TheamedText style={{ marginTop: 1, fontSize: 16 }}>Tube Time User</TheamedText>
                </View>
            </ThemedUiBox>

            <ListView style={{ marginBottom: 20 }}>
                <TouchableOpacity onPress={() => router.push('/settings/editProfile')}>
                    <ListItem horizontal>
                        <TheamedText style={{ flex: 1, fontWeight: "600", fontSize: 16 }}>Edit Profile</TheamedText>
                        <Ionicons name="person-circle" size={25} color="#007AFF" />
                    </ListItem>
                </TouchableOpacity>
            </ListView>

            <ListView>
                <TouchableOpacity onPress={logoutUser}>
                    <ListItem horizontal>
                        <TheamedText style={{ flex: 1, fontWeight: "600", fontSize: 16 }}>Logout</TheamedText>
                        <Ionicons name="arrow-forward-circle" size={25} color="#FF0000" />
                    </ListItem>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() =>
                        Alert.alert(
                            'Confirm',
                            'Are you sure you want to delete your account?',
                            [
                                { text: 'No' },
                                { text: 'Yes', onPress: () => deleteUser() },
                            ],
                            { cancelable: false }
                        )
                    }
                >
                    <ListItem horizontal>
                        <TheamedText style={{ flex: 1, fontWeight: "600", fontSize: 16 }}>Delete Account</TheamedText>
                        <Ionicons name="close-circle" size={25} color="#FF0000" />
                    </ListItem>
                </TouchableOpacity>
            </ListView>
        </TheamedView>
    );
};

export default Settings;

const styles = StyleSheet.create({
    initialsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
    },
    initialsCircle: {
        width: 75,
        height: 75,
        borderRadius: 50,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    initialsText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 30,
    },
    nameContainer: {
        flexDirection: 'column',
    },
    nameText: {
        fontSize: 25,
        fontWeight: "600",
    },
    box: {
        marginBottom: 20,
    },
});
