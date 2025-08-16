import { StyleSheet, Text, View, Alert, useColorScheme } from 'react-native'
import ThemedView from '../../components/TheamedView'
import TheamedText from '../../components/TheamedText'
import { useRouter, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import ThemedActivityIndicator from '../../components/TheamedActivatyIndicator';
import lineIdToInfo from '../../functions/lineIdToInfo.js';
import { Colors } from '../../constants/colours';

const LineView = () => {
    const params = useLocalSearchParams();
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)
    const [lineData, setLineData] = useState(null)

    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme || 'light']

    useEffect(() => {
        const getLineInfo = async () => {
            try {
                const responce = await fetch(`https://api.kamrantailor.com/tubeTime/lineInfo?id=${params.id}`);
                const data = await responce.json();
                setLineData(data);
                setLoading(false)
            } catch (err) {
                setError(true);
                console.log(err)
                Alert.alert("Error", "Error fetching data");
            }
        }

        getLineInfo();
    }, [])


    if (!params.id || error) {
        return (
            <ThemedView safe={false}>
                <TheamedText>Error</TheamedText>
            </ThemedView>
        )
    }

    if (loading) {
        return (
            <ThemedView safe={false}>
                <ThemedActivityIndicator />
            </ThemedView>
        )
    }
    const statusSeverity = lineData.lineStatus.lineStatuses[0].statusSeverity;
    const lineConstantInfo = lineIdToInfo(params.id);
    let status = "";
    let icon = "";
    let color = "";

    if (statusSeverity === 0) {
        status = 'Special Service'; color = 'red'; icon = "⚠️";
    } else if (statusSeverity === 1) {
        status = 'Closed'; color = 'red'; icon = "⛔️";
    } else if (statusSeverity === 2) {
        status = 'Suspended'; color = 'orange'; icon = "⛔️";
    } else if (statusSeverity === 3) {
        status = 'Part Suspended'; color = 'orange'; icon = "⛔️";
    } else if (statusSeverity === 4) {
        status = 'Planned Closure'; color = 'orange'; icon = "🏗️";
    } else if (statusSeverity === 5) {
        status = 'Part Closure'; color = 'orange'; icon = "⛔️";
    } else if (statusSeverity === 6) {
        status = 'Severe Delays'; color = 'red'; icon = "⚠️";
    } else if (statusSeverity === 7) {
        status = 'Reduced Service'; color = 'red'; icon = "⚠️";
    } else if (statusSeverity === 8) {
        status = 'Bus Service'; color = 'orange'; icon = "🚌";
    } else if (statusSeverity === 9) {
        status = 'Minor Delays'; color = 'orange'; icon = "⚠️";
    } else if (statusSeverity === 10) { status = 'Good Service'; color = 'green'; icon = "✅" }

    return (
        <ThemedView safe={false}>
            <View style={{
                backgroundColor: lineConstantInfo.bgColor,
                padding: 15,
                borderRadius: 15,
                alignItems: 'center',      // Centers horizontally
                justifyContent: 'center'   // Centers vertically
            }}>
                <Text style={{
                    fontSize: 30,
                    fontWeight: '600',
                    color: lineConstantInfo.fgColor
                }}>
                    {lineData.name}
                </Text>
                <Text style={{
                    fontSize: 20,
                    color: lineConstantInfo.fgColor
                }}>{icon} {lineData.lineStatus.lineStatuses[0].statusSeverityDescription}</Text>
                {lineData.lineStatus.lineStatuses[0].statusSeverity !== 10 && (
                    <Text style={{ marginTop: 10, color: lineConstantInfo.fgColor }}>
                        {lineData.lineStatus.lineStatuses[0].reason}
                    </Text>
                )}
            </View>

            <TheamedText style={styles.title}>Click on a box to see more:</TheamedText>
            <View style={{ flexDirection: 'row', flex: 1 }}>
                <View style={{
                    flex: 1,
                    backgroundColor: theme.uiBackground,
                    padding: 15,
                    borderRadius: 15,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 5
                }}>
                    <TheamedText style={styles.largeText}>{lineData.stations.length + 1}</TheamedText>
                    <TheamedText style={styles.subText}>🚏 Total Stations</TheamedText>
                </View>

                <View style={{
                    flex: 1,
                    backgroundColor: theme.uiBackground,
                    padding: 15,
                    borderRadius: 15,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginLeft: 5
                }}>
                    <TheamedText style={styles.largeText}>{lineData.operatingTrains.length + 1}</TheamedText>
                    <TheamedText style={styles.subText}>🚂 Trains Operating</TheamedText>
                </View>
            </View>

            <View
                style={{
                    backgroundColor: theme.uiBackground,
                    padding: 15,
                    borderRadius: 15,
                    marginTop: 10
                }}
            >
                {/* Heading - centered */}
                <TheamedText style={{ textAlign: 'center', fontWeight: 600, fontSize: 20, marginBottom: 7 }}>
                    ♿️ Accessibility
                </TheamedText>

                {/* Sub-text - left-aligned */}
                {lineData.liftDisruptions.length === 0 ? (
                    <TheamedText style={{ textAlign: 'left', fontSize: 16 }}>
                        ✅ No Lift's Disrupted
                    </TheamedText>
                ) : (
                    <TheamedText style={{ textAlign: 'left', fontSize: 16 }}>
                        ❌ Lift's Disrupted
                    </TheamedText>
                )}
            </View>

        </ThemedView>

    )
}

export default LineView

const styles = StyleSheet.create({
    largeText: {
        fontSize: 60,
        fontWeight: 500
    },
    subText: {
        fontWeight: '500',
        fontSize: 16,
        marginHorizontal: -20
    },
    title: {
        fontWeight: '600',
        fontSize: 18,
        marginBottom: 5,
        marginTop: 20
    },
})