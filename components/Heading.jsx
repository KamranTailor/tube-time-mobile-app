import { StyleSheet, Text, View, useColorScheme } from 'react-native'
import React from 'react'
import { Colors as colors } from '../constants/colours.js'

const Heading = ({ style, children, ...props }) => {
    const colorScheme = useColorScheme()
    const theme = colors[colorScheme || 'light']

    return (
        <View style={styles.headingContainer}>
            <Text style={[styles.heading, style, {color: theme.text}]} {...props}>
                {children}
            </Text>
        </View>
    )
}

export default Heading

const styles = StyleSheet.create({
    heading: {
        fontSize: 30,
        fontWeight: 'bold',
        marginBottom: 0,
    },
    headingContainer: {
        alignItems: 'center',
    },
})
