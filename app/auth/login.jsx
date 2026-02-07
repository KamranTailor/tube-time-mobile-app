import { StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native'
import ThemedView from '../../components/TheamedView'
import TheamedText from '../../components/TheamedText'
import Heading from '../../components/Heading'
import TheamedInput from '../../components/TheamedInput'
import ThemedUiBox from '../../components/ThemedUiBox'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage';

const Login = () => {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async () => {
        try {
            const response = await fetch('https://api.kamrantailor.com/v1/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    email, 
                    password,
                    serviceSlug: "tube-time" 
                }),
                credentials: 'include'
            });

            const data = await response.json();
            if (!response.ok) {
                Alert.alert(data.error || "Error contacting server");
                return;
            }

            if (data.user?.id && data.user?.firstName && data.refreshToken && data.accessToken) {
                await AsyncStorage.setItem('userName', data.user.firstName);
                await AsyncStorage.setItem('refreshToken', data.refreshToken);
                await AsyncStorage.setItem('accessToken', data.accessToken);
                await AsyncStorage.setItem('userId', data.user.id.toString());

                router.push('/status');
            } else {
                Alert.alert("Error contacting server", "Please try again later");
            }
        } catch (err) {
            console.log("Login error:", err);
            Alert.alert('Error', 'Unable to log in. Please try again.');
        }
    };

    return (
        <ThemedView safe={false}>
            <Heading>Login</Heading>

            <TheamedText style={styles.label}>📧 Email: </TheamedText>
            <TheamedInput 
                placeholder="Email" 
                keyboardType="email-address" 
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none" 
            />

            <TheamedText style={styles.label}>🔒 Password: </TheamedText>
            <TheamedInput 
                placeholder="Password" 
                value={password}
                onChangeText={setPassword}
                secureTextEntry 
            />

            <TouchableOpacity activeOpacity={0.7} onPress={() => handleSubmit()}>
                <ThemedUiBox style={{ marginTop: 15 }}>
                    <TheamedText style={{ textAlign: 'center', fontSize: 16 }}>
                        Login
                    </TheamedText>
                </ThemedUiBox>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 15 }}>
                <TouchableOpacity onPress={() => router.push('/auth/register')}>
                    <Text style={{ color: "#6849a7", fontSize: 16, marginHorizontal: 5 }}>
                        Create an Account
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/auth/forgotPassword')}>
                    <Text style={{ color: "#6849a7", fontSize: 16, marginHorizontal: 5 }}>
                        Forgot Password?
                    </Text>
                </TouchableOpacity>
            </View>
        </ThemedView>
    )
}

export default Login

const styles = StyleSheet.create({
    label: {
        marginTop: 10,
        marginLeft: 5,
        fontWeight: "600",
        fontSize: 16
    }
})
