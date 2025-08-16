import { StyleSheet, Text, View, useColorScheme } from 'react-native'
import React from 'react'
import { Colors as colors } from '../constants/colours.js'

const TheamedText = ({ style, children, ...props }) => {
    const colorScheme = useColorScheme()
    const theme = colors[colorScheme || 'light']

    return (
        <Text style={[style, {color: theme.text}]} {...props}>
                {children}
        </Text>
    )
}

export default TheamedText

const styles = StyleSheet.create({})
