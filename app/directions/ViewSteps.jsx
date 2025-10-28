import { StyleSheet, View, useColorScheme } from 'react-native';
import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import ThemedView from '../../components/TheamedView';
import TheamedText from '../../components/TheamedText';
import { ListItem, ListView } from '../../components/ListView.jsx';
import directionKeys from '../../constants/directionKeys.js';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colours.js';

const ViewSteps = () => {
    const params = useLocalSearchParams();
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme || "light"]

    // Parse route if it exists
    const route = params.route ? JSON.parse(params.route) : { steps: [] };

    return (
        <ThemedView safe={false}>
            <ListView>
                {route.steps.map((step, index) => {
                    const turnDirection = step.turnDirection || 'CONTINUE';

                    let iconName;
                    try {
                        iconName = directionKeys[turnDirection]?.icon;
                    } catch (e) {
                        console.log(e);
                        iconName = 'help-circle';
                    }

                    return (
                        <ListItem key={index} style={styles.listItem}>
                            {/* Left Icon */}
                            <View style={styles.left}>
                                <Ionicons name={iconName} size={35} color={theme.iconColorFocused}/>
                            </View>

                            {/* Right Content */}
                            <View style={styles.right}>
                                <TheamedText style={styles.instruction}>
                                    {step.descriptionHeading} {step.description}
                                </TheamedText>

                                {step.streetName ? (
                                    <TheamedText style={styles.streetName}>{step.streetName}</TheamedText>
                                ) : null}
                            </View>
                        </ListItem>
                    );
                })}
            </ListView>
        </ThemedView>
    );
};

export default ViewSteps;

const styles = StyleSheet.create({
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    left: {
        marginRight: 12,
        paddingLeft: 4,
        paddingRight: 4,
    },
    right: {
        flex: 1,
        justifyContent: 'center'
    },
    instruction: {
        fontSize: 16,
        fontWeight: '500'
    },
    streetName: {
        fontSize: 14,
        color: '#888'
    }
});
