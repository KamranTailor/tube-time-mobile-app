import React from 'react'
import { ActivityIndicator, StyleSheet, View,useColorScheme } from 'react-native'
import { Colors } from '../constants/colours';

const ThemedActivityIndicator = ({ size = 'large', color = '#000', style }) => {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme || 'light']

    return (
        <View style={[styles.loadingIndicator, style]}>
            <ActivityIndicator size={size} color={theme.text} />
        </View>
    )
}

export default ThemedActivityIndicator

const styles = StyleSheet.create({
    loadingIndicator: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
})
