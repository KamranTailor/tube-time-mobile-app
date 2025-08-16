import { Tabs } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { Colors } from "../../constants/colours"
import { useColorScheme } from "react-native"

const CoreLayout = () => {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme || 'light']


    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: theme.navBackground,
                    paddingTop: 10,
                    height: 90,
                    borderBlockColor: theme.navBackground,
                },
                tabBarActiveTintColor: theme.iconColorFocused,
                tabBarInactiveTintColor: theme.iconColor,

            }}
        >
            <Tabs.Screen
                name="search"
                options={{
                    title: 'Search',
                    tabBarIcon: ({ focused }) => (
                        <Ionicons
                            name={focused ? 'search' : 'search-outline'}
                            size={24}
                            color={focused ? theme.iconColorFocused : theme.iconColor}
                        />
                    )
                }}
            />
            <Tabs.Screen
                name="nearby"
                options={{ 
                    title: 'Nearby', 
                    tabBarIcon: ({ focused }) => (
                        <Ionicons
                            name={focused ? 'navigate' : 'navigate-outline'}
                            size={24}
                            color={focused ? theme.iconColorFocused : theme.iconColor}
                        />
                    )
                }}
            />
            <Tabs.Screen
                name="status"
                options={{ title: 'Status',
                    tabBarIcon: ({ focused }) => (
                        <Ionicons
                            name={focused ? 'information-circle' : 'information-circle-outline'}
                            size={24}
                            color={focused ? theme.iconColorFocused : theme.iconColor}
                        />
                    )
                 }}
            />
            <Tabs.Screen
                name="directions"
                options={{ title: 'Directions',
                    tabBarIcon: ({ focused }) => (
                        <Ionicons
                            name={focused ? 'map' : 'map-outline'}
                            size={24}
                            color={focused ? theme.iconColorFocused : theme.iconColor}
                        />
                    )
                 }}
            />
            <Tabs.Screen
                name="settings"
                options={{ title: 'Settings', 
                    tabBarIcon: ({ focused }) => (
                        <Ionicons
                            name={focused ? 'settings' : 'settings-outline'}
                            size={24}
                            color={focused ? theme.iconColorFocused : theme.iconColor}
                        />
                    )
                 }}
            />
        </Tabs>
    )
}

export default CoreLayout