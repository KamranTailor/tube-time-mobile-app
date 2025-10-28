import { StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';
import React, { useState, useCallback } from 'react';
import ThemedView from '../../components/TheamedView';
import LineStatusOverview from '../../components/lineStatusOverview';
import ThemedActivityIndicator from '../../components/TheamedActivatyIndicator';
import Heading from '../../components/Heading';
import TheamedText from '../../components/TheamedText';
import { useRouter, useFocusEffect } from 'expo-router';

const Status = () => {
    const [status, setStatus] = useState(null);
    const [disruptions, setDisruptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const fetchStatus = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch('https://api.kamrantailor.com/tubeTime/status');
            const data = await response.json();
            const localDisruptions = [];

            if (!response.ok) {
                Alert.alert("Error Fetching Data");
                return;
            }

            // Tube
            for (let i in data.data[0].tubeData) {
                if (data.data[0].tubeData[i].lineStatuses[0].statusSeverity !== 10) {
                    localDisruptions.push(data.data[0].tubeData[i]);
                    delete data.data[0].tubeData[i];
                }
            }

            // Overground
            for (let i in data.data[0].overgroundData) {
                if (data.data[0].overgroundData[i].lineStatuses[0].statusSeverity !== 10) {
                    localDisruptions.push(data.data[0].overgroundData[i]);
                    delete data.data[0].overgroundData[i];
                }
            }

            // Elizabeth, DLR, Tram
            if (data.data[0].elizabethData[0].lineStatuses[0].statusSeverity !== 10) {
                localDisruptions.push(data.data[0].elizabethData[0]);
                delete data.data[0].elizabethData;
            }

            if (data.data[0].dlrData[0].lineStatuses[0].statusSeverity !== 10) {
                localDisruptions.push(data.data[0].dlrData[0]);
                delete data.data[0].dlrData;
            }

            if (data.data[0].tramData[0].lineStatuses[0].statusSeverity !== 10) {
                localDisruptions.push(data.data[0].tramData[0]);
                delete data.data[0].tramData;
            }

            setDisruptions(localDisruptions);
            setStatus(data);
        } catch (error) {
            Alert.alert("Error Fetching Data");
            console.log('Error fetching status:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    // 🔄 refresh every time the screen is focused
    useFocusEffect(
        useCallback(() => {
            fetchStatus();
        }, [fetchStatus])
    );

    if (loading) {
        return (
            <ThemedView>
                <ThemedActivityIndicator />
            </ThemedView>
        );
    }

    const handlePress = (lineId) => {
        router.push({
            pathname: '/status/LineView',
            params: { id: lineId },
        });
    };

    return (
        <ThemedView>
            <Heading style={styles.heading}>Current Status</Heading>

            {disruptions.length > 0 ? (
                <>
                    <TheamedText style={styles.subheading}>Disruptions Present</TheamedText>
                    {disruptions.map((line, index) => (
                        <TouchableOpacity key={index} onPress={() => handlePress(line.id)}>
                            <LineStatusOverview lineName={line.name} lineId={line.id} lineStatuses={line.lineStatuses} />
                        </TouchableOpacity>
                    ))}
                </>
            ) : (
                <Text style={styles.noDisruptions}></Text>
            )}

            {status.data[0].tubeData.length > 0 && (
                <>
                    <TheamedText style={styles.subheading}>Tube Lines</TheamedText>
                    {status.data[0].tubeData.map((line, index) => (
                        <TouchableOpacity key={index} onPress={() => handlePress(line.id)}>
                            <LineStatusOverview lineName={line.name} lineId={line.id} lineStatuses={line.lineStatuses} />
                        </TouchableOpacity>
                    ))}
                </>
            )}

            {status.data[0].overgroundData.length > 0 && (
                <>
                    <TheamedText style={styles.subheading}>Overground Lines</TheamedText>
                    {status.data[0].overgroundData.map((line, index) => (
                        <TouchableOpacity key={index} onPress={() => handlePress(line.id)}>
                            <LineStatusOverview lineName={line.name} lineId={line.id} lineStatuses={line.lineStatuses} />
                        </TouchableOpacity>
                    ))}
                </>
            )}

            {(status.data[0].dlrData || status.data[0].elizabethData || status.data[0].tramData) && (
                <TheamedText style={styles.subheading}>Other Lines</TheamedText>
            )}

            {status.data[0].elizabethData?.[0] && (
                <TouchableOpacity onPress={() => handlePress(status.data[0].elizabethData[0].id)}>
                    <LineStatusOverview
                        lineName={status.data[0].elizabethData[0].name}
                        lineId={status.data[0].elizabethData[0].id}
                        lineStatuses={status.data[0].elizabethData[0].lineStatuses}
                    />
                </TouchableOpacity>
            )}

            {status.data[0].dlrData?.[0] && (
                <TouchableOpacity onPress={() => handlePress(status.data[0].dlrData[0].id)}>
                    <LineStatusOverview
                        lineName={status.data[0].dlrData[0].name}
                        lineId={status.data[0].dlrData[0].id}
                        lineStatuses={status.data[0].dlrData[0].lineStatuses}
                    />
                </TouchableOpacity>
            )}

            {status.data[0].tramData?.[0] && (
                <TouchableOpacity onPress={() => handlePress(status.data[0].tramData[0].id)}>
                    <LineStatusOverview
                        lineName={status.data[0].tramData[0].name}
                        lineId={status.data[0].tramData[0].id}
                        lineStatuses={status.data[0].tramData[0].lineStatuses}
                    />
                </TouchableOpacity>
            )}
        </ThemedView>
    );
};

export default Status;

const styles = StyleSheet.create({
    loadingIndicator: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    subheading: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 3,
        marginTop: 15,
    },
});
