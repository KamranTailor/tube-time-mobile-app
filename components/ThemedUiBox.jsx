import { View, useColorScheme, ScrollView } from 'react-native'
import { Colors as colors } from '../constants/colours.js'

const ThemedUiBox = ({ style,  children, ...props }) => {
    const colorScheme = useColorScheme()
    const theme = colors[colorScheme || 'light']

    return (
        <View
            style={[
                {
                    backgroundColor: theme.uiBackground,
                    flex: 1,
                    padding: 15,
                    borderRadius: 15
                },
                style,
            ]}
            {...props}
        >
            {children}
        </View>
    );
}

export default ThemedUiBox