import { StyleSheet, Text, View, useColorScheme } from 'react-native'
import React from 'react'
import { Colors as colors } from '../constants/colours';
import lineIdToInfo from '../functions/lineIdToInfo';
import TheamedText from './TheamedText';

const StationCard = ({ name, lines }) => {
    const colorScheme = useColorScheme()
    const theme = colors[colorScheme || 'light']

    return (
        <View
            style={{
                backgroundColor: theme.uiBackground,
                padding: 20,
                borderRadius: 10,
                marginVertical: 10,
                borderColor: theme.sectionDivider,
                borderWidth: 1,
            }}
        >
            <Text
                style={{
                    fontSize: 20,
                    fontWeight: 'bold',
                    color: theme.text,
                    marginBottom: 7,
                }}
            >
                {name}
            </Text>

            <View
                style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                }}
            >
                {lines.length === 0 && (
                    <TheamedText style={{ color: theme.text }}>No TFL Rail Services</TheamedText>
                )}

                {lines.map((line) => {
                    const { bgColor, fgColor, shortHand } = lineIdToInfo(line.id);
                    return (
                        <View
                            key={line.id}
                            style={{
                                backgroundColor: bgColor,
                                padding: 5,
                                borderRadius: 5,
                                width: 45,
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: 2.5, 
                            }}
                        >
                            <Text
                                style={{
                                    color: fgColor,
                                    fontWeight: 'bold',
                                }}
                            >
                                {shortHand}
                            </Text>
                        </View>
                    );
                })}
            </View>

        </View>
    )
}

export default StationCard

const styles = StyleSheet.create({})