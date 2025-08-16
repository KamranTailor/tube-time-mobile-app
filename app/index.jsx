import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import ThemedView from '../components/TheamedView';
import ThemedActivityIndicator from '../components/TheamedActivatyIndicator';
import TheamedText from '../components/TheamedText';

const Index = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkLoginStatus = async () => {
            try {
                const storedId = await AsyncStorage.getItem('userId');
                const storedRefreshToken = await AsyncStorage.getItem('refreshToken'); // assuming this is refresh token

                if (storedId && storedRefreshToken) {
                    const response = await fetch(
                        'https://api.kamrantailor.com/users/refresh',
                        {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                refreshToken: storedRefreshToken,
                                userId: storedId,
                            }),
                            credentials: 'include',
                        }
                    );

                    const data = await response.json();

                    if (response.ok && data.accessToken) {
                        router.replace('/status');
                    } else {
                        router.replace('/auth/login');
                    }
                } else {
                    router.replace('/auth/login');
                }
            } catch (err) {
                console.log('Error checking login status:', err);
                router.replace('/auth/login');
            } finally {
                setLoading(false);
            }
        };

        checkLoginStatus();
    }, []);

    if (loading) {
        return (
            <ThemedView style={styles.container}>
                <ThemedActivityIndicator />
                <TheamedText>Checking login status...</TheamedText>
            </ThemedView>
        );
    }

    return null; // nothing else to render, user will be redirected
};

export default Index;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
