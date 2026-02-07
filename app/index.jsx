import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, Image, Button, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import ThemedView from '../components/TheamedView';
import ThemedActivityIndicator from '../components/TheamedActivatyIndicator';
import TheamedText from '../components/TheamedText';
import { getValidAccessToken } from '../functions/getValidToken';
import ThemedUiBox from '../components/ThemedUiBox';

const Index = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkLoginStatus = async () => {
            try {

                const token = await getValidAccessToken();
                if (token) {
                    router.replace('/status');
                }

            } catch (err) {
                console.log('Error checking login status:', err);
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
    } else {
        return (
            <View style={{ flex: 1 }}>
                <ThemedView style={{ flex: 1, padding: 16 }}>
                    {/* TOP CONTENT */}
                    <View>
                        <TheamedText
                            style={{
                                marginTop: 16,
                                textAlign: 'center',
                                fontSize: 27,
                                fontWeight: 'bold',
                            }}
                        >
                            Welcome to Tube Time!
                        </TheamedText>

                        <TheamedText
                            style={{
                                textAlign: 'center',
                                fontSize: 16,
                                marginBottom: 30,
                            }}
                        >
                            Your ultimate guide for transport in London.
                        </TheamedText>

                        <View style={{ alignItems: 'center' }}>
                            <View
                                style={{
                                    width: 200,
                                    height: 200,
                                    borderRadius: 100,
                                    overflow: 'hidden',
                                }}
                            >
                                <Image
                                    source={require('../assets/iconUse.png')}
                                    style={{
                                        width: 240,
                                        height: 240,
                                        marginLeft: -20,
                                        marginTop: -20,
                                    }}
                                    resizeMode="cover"
                                />
                            </View>
                        </View>
                    </View>

                    {/* PUSHER */}

                    {/* BOTTOM BUTTONS */}
                        <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/auth/login')}>
                            <ThemedUiBox style={{ marginTop: 15 }}>
                                <TheamedText style={{ textAlign: 'center', fontSize: 16 }}>
                                    Login
                                </TheamedText>
                            </ThemedUiBox>
                        </TouchableOpacity>

                        <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/auth/register')}>
                            <ThemedUiBox style={{ marginTop: 15 }}>
                                <TheamedText style={{ textAlign: 'center', fontSize: 16 }}>
                                    Sign Up
                                </TheamedText>
                            </ThemedUiBox>
                        </TouchableOpacity>
                </ThemedView>
            </View>


        )
    }
};

export default Index;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
    },
    centerWrapper: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    icon: {
        width: 150,
        height: 150,
        borderRadius: 37,

    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 40,
    },
});


