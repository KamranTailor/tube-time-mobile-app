import ThemedView from '../../components/TheamedView.jsx';
import TheamedText from '../../components/TheamedText.jsx';
import { useRouter, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, View, useColorScheme, StyleSheet, TouchableOpacity } from 'react-native';
import TheamedActivatyIndicator from '../../components/TheamedActivatyIndicator.jsx'
import { ListItem, ListView } from '../../components/ListView.jsx';
import modesToInfo from '../../functions/modesToInfo.js'
import { Colors } from '../../constants/colours.js';

const ViewDirections = () => {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme || 'light'];
    const params = useLocalSearchParams();
    const [directionData, setDirectionData] = useState(null);
    const [displayStatus, setDisplayStatus] = useState('selectingRoute');

    const router = useRouter()


    if (params.toDis == "🧭 Your Location") { params.toDis = "Your Location" }
    else if (params.toDis == "🏠 Home") { params.toDis = "Home" }
    else if (params.toDis == "🏢 Work") { params.toDis = "Work" }

    if (params.fromDis == "🧭 Your Location") { params.fromDis = "Your Location" }
    else if (params.fromDis == "🏠 Home") { params.fromDis = "Home" }
    else if (params.fromDis == "🏢 Work") { params.fromDis = "Work" }

    useEffect(() => {
        const fetchDirections = async () => {
            const response = await fetch('https://api.kamrantailor.com/tubeTime/directions/route', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    from: `${params.fromLat},${params.fromLon}`,
                    to: `${params.toLat},${params.toLon}`,
                    timeType: params.timeType,
                    selectedDate: params.selectedDate,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                Alert.alert("Server Error", "Error getting directions please try again later.")
                setDirectionData(false)
                return;
            }
            setDirectionData(data.data)
        }

        fetchDirections()
    }, [])

    if (directionData == null) {
        return (
            <ThemedView safe={false}>
                <TheamedActivatyIndicator />
            </ThemedView>
        );
    }

    if (directionData == false) {
        return (
            <ThemedView safe={false}>
                <TheamedText>Error</TheamedText>
            </ThemedView>
        );
    }

    return (
        <ThemedView safe={false}>

            <TheamedText style={{ fontSize: 18, fontWeight: '600' }}>From:</TheamedText>
            <TheamedText style={[styles.box, { backgroundColor: theme.uiBackground }]}> 📍 {params.fromDis} </TheamedText>
            <TheamedText style={{ fontSize: 18, fontWeight: '600' }}>To:</TheamedText>
            <TheamedText style={[styles.box, { backgroundColor: theme.uiBackground, marginBottom: 30 }]}>🎯 {params.toDis}</TheamedText>


            {displayStatus == "selectingRoute" && (
                <ListView title="Select Route:">
                    {directionData.journeys.map((journey, index) => {
                        let disruptions = false;
                        let obsticals = false;
                        for (let leg of journey.legs) {
                            if (leg.obstacles) {
                                for (let obstacle of leg.obstacles) {
                                    if (obstacle.type === "STAIRS" || obstacle.type === "ESCALATOR") {
                                        obsticals = true;
                                    }
                                }
                            }
                            if (leg.isDisrupted) {
                                disruptions = true;
                            }
                        }
                        return (
                            <TouchableOpacity
                                onPress={async () => {
                                    router.push({
                                        pathname: '/directions/ViewRoute',
                                        params: { route: JSON.stringify(journey) } // ✅ Key-value object
                                    });

                                }}
                                key={index}
                            >
                                <ListItem style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                                    <View style={{
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: 5,
                                        width: '100%' // 🔹 Ensure space-between works
                                    }}>
                                        <TheamedText style={{ fontSize: 20, fontWeight: '600' }}>
                                            {new Date(journey.startDateTime).toTimeString().slice(0, 5)} → {new Date(journey.arrivalDateTime).toTimeString().slice(0, 5)}
                                        </TheamedText>

                                        <TheamedText style={{ fontSize: 16 }}>
                                            💰£{(journey.fare?.totalCost || 0) / 100}
                                        </TheamedText>
                                    </View>


                                    <TheamedText style={{ marginBottom: 10, marginTop: 3 }}>
                                        🕒 {journey.duration} min
                                        {disruptions ? " | ⚠️ Disruption" : ""}
                                        {obsticals ? " | 🚫 Not Step Free" : " | ♿️ Step Free"}
                                    </TheamedText>

                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                        {journey.legs.map((leg, legIndex) => {
                                            const mode = modesToInfo(leg.mode.id);
                                            return (
                                                <TheamedText key={legIndex} style={{ marginRight: 6 }}>
                                                    {mode.emoji} 
                                                    {leg.mode.id == 'tube' || 'bus' ? (
                                                        ` ${leg.routeOptions[0].name} ${leg.duration}min`           
                                                    ) : (
                                                        `${mode.name} ${leg.duration}min`
                                                    )}
                                                    {legIndex < journey.legs.length - 1 ? " → " : ""}
                                                </TheamedText>
                                        )})}
                                    </View>

                                </ListItem>
                            </TouchableOpacity>
                        )
                    })}


                </ListView>
            )}
        </ThemedView>
    )

};


export default ViewDirections;

const styles = StyleSheet.create({
    box: {
        padding: 16,
        borderRadius: 10,
        maxWidth: '100%',
        marginTop: 5,
        fontSize: 16,
        marginBottom: 10,
    },
})