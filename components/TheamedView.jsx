import { View, useColorScheme, ScrollView } from 'react-native'
import React from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Colors as colors } from '../constants/colours.js'

const ThemedView = ({ style, safe = true, children, scroll, ...props }) => {
    const colorScheme = useColorScheme()
    const theme = colors[colorScheme || 'light']

    const insets = useSafeAreaInsets()

    const paddingStyle = safe
        ? {
            paddingTop: insets.top + 20,
        }
        : {
            paddingTop: 20
        };

    return (
        <View
            style={[
                {
                    backgroundColor: theme.background,
                    flex: 1,
                    ...paddingStyle,
                    paddingRight: insets.right + 20,
                    paddingLeft: insets.left + 20,
                },
                style,
            ]}
            {...props}
        >
            <ScrollView keyboardShouldPersistTaps="handled" >{children}</ScrollView> 
        </View>
    );
}

export default ThemedView