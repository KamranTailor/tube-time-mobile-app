import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React from 'react'
import ThemedView from '../../components/TheamedView'
import { useState, useEffect } from 'react'
import TheamedText from '../../components/TheamedText'
import TheamedInput from '../../components/TheamedInput'
import ThemedUiBox from '../../components/ThemedUiBox'
import { useRouter } from 'expo-router'

const forgotPassword = () => {
    const [email, setEmail] = useState("");
    const router = useRouter();

    const handleSubmit = async () => {
        try {
            const response = await fetch('https://api.kamrantailor.com/v1/auth/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    email, 
                    serviceSlug: "tube-time" 
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Error contacting server");
                return;
            }

            alert("Email Sent", "Check your inbox for instructions to reset your password.");
            router.push('/auth/login');
        } catch (err) {
            console.log("Forgot Password error:", err);
            alert('Error', 'Unable to process your request. Please try again.');
        }
    }
    
    return (
        <ThemedView safe={false}>
            <TheamedText style={styles.label}>📧 Email: </TheamedText>
            <TheamedInput 
                placeholder="Email" 
                keyboardType="email-address" 
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none" 
            />

            <TouchableOpacity activeOpacity={0.7} onPress={() => handleSubmit()}>
                <ThemedUiBox style={{ marginTop: 15 }}>
                    <TheamedText style={{ textAlign: 'center', fontSize: 16 }}>
                        Reset Password
                    </TheamedText>
                </ThemedUiBox>
            </TouchableOpacity>

        </ThemedView>
    )
}

export default forgotPassword

const styles = StyleSheet.create({})