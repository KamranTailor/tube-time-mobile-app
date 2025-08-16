import { StyleSheet, Text, View, useColorScheme } from 'react-native'
import { Stack } from 'expo-router'
import React from 'react'
import { Colors } from '../constants/colours';

const RootLayout = () => {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme || 'light']

    return (
        <Stack screenOptions={{
            headerStyle: {
                backgroundColor: theme.navBackground,
            },
            headerTitleStyle: {
                color: theme.text,
            },
        }}>
            <Stack.Screen name="index" options={{ headerShown: false, title: 'Home' }} />

            <Stack.Screen name="(core)" options={{ headerShown: false, title: 'Back' }} />
            
            <Stack.Screen name="auth/login" options={{ headerShown: false, title: 'Login' }} />
            <Stack.Screen name="auth/register" options={{ headerShown: false, title: 'Route' }} />
            
            
            <Stack.Screen name="(extraPages)/viewDirections" options={{ title: 'Directions' }} />
            <Stack.Screen name="(extraPages)/ViewRoute" options={{ title: 'Route' }} />
            <Stack.Screen name="(extraPages)/ViewStops" options={{ title: 'View Stops' }} />


            <Stack.Screen name="status/LineView" options={{ title: 'Line Detail' }} />

        </Stack>
    )
}

export default RootLayout

const styles = StyleSheet.create({})