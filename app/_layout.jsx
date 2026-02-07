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
            
            <Stack.Screen name="auth/login" options={{ headerShown: true, title: 'Login' }} />
            <Stack.Screen name="auth/register" options={{ headerShown: true, title: 'Register' }} />
            <Stack.Screen name="auth/forgotPassword" options={{ headerShown: true, title: 'Forgot Password' }} />
            
            <Stack.Screen name="busStop/stop" options={{ title: 'Bus Stop' }} />

            <Stack.Screen name="status/LineView" options={{ title: 'Line Detail' }} />

            <Stack.Screen name="stations/railStation" options={{ title: 'Station' }} />
            <Stack.Screen name="stations/fullArrivals" options={{ title: 'Departures' }} />
            <Stack.Screen name="stations/tubeArrivals" options={{ title: 'Departures' }} />

            <Stack.Screen name="settings/editProfile" options={{ title: 'Edit Profile' }} />

            <Stack.Screen name="directions/viewDirections" options={{ title: 'Directions' }} />
            <Stack.Screen name="directions/enterLocation" options={{ title: 'Enter Location' }} />
            <Stack.Screen name="directions/ViewRoute" options={{ title: 'Route' }} />
            <Stack.Screen name="directions/ViewStops" options={{ title: 'View Stops' }} />

        </Stack>
    )
}

export default RootLayout

const styles = StyleSheet.create({})