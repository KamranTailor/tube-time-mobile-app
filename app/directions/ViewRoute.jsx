import { StyleSheet, View, Dimensions, useColorScheme, Alert, TouchableOpacity, Text } from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import ThemedView from '../../components/TheamedView.jsx';
import { ListItem, ListView } from '../../components/ListView.jsx';
import TheamedText from '../../components/TheamedText.jsx';
import modesToInfo from '../../functions/modesToInfo.js';
import { darkMapStyle } from '../../constants/darkMapStyle.js';
import MapView, { Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Colors } from '../../constants/colours.js';
import lineIdToInfo from '../../functions/lineIdToInfo.js';

const ViewRoute = () => {
    const params = useLocalSearchParams();
    const router = useRouter()
    // Parse the JSON string passed via "route"
    const route = JSON.parse(params.route);
    const legs = route.legs || [];

    const [expandedLegs, setExpandedLegs] = useState({});
    const [location, setLocation] = useState(null);
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme || 'light'];

    const mapRef = useRef(null);

    useEffect(() => {
        const getUserLocation = async () => {
            try {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    Alert.alert('Permission denied', 'Location permission is required to get nearby stations');
                    return;
                }

                let userLocation = await Location.getCurrentPositionAsync({});
                const { latitude, longitude } = userLocation.coords;
                setLocation({ latitude, longitude });
            } catch (error) {
                Alert.alert('Error', error.message);
            }
        };

        getUserLocation();
    }, []);

    // Flatten all coordinates from legs + add user location
    const allCoords = legs.flatMap(leg =>
        JSON.parse(leg.path.lineString).map(([lat, lon]) => ({
            latitude: lat,
            longitude: lon,
        }))
    );

    if (location) {
        allCoords.push(location);
    }

    useEffect(() => {
        if (allCoords.length > 0 && mapRef.current) {
            mapRef.current.fitToCoordinates(allCoords, {
                edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                animated: true,
            });
        }
    }, [allCoords]);

    return (
        <ThemedView safe={false}>
            <MapView
                ref={mapRef}
                style={styles.map}
                provider="google"
                customMapStyle={
                    colorScheme === 'dark'
                        ? darkMapStyle
                        : [
                            {
                                featureType: 'transit',
                                elementType: 'labels',
                                stylers: [{ visibility: 'off' }],
                            },
                        ]
                }
                showsUserLocation
            >
                {legs.map((leg, index) => {
                    let strokeColor = "#0000FF"

                    if (leg.mode.id == "walking") {
                        strokeColor = "#0000FF"

                    } else if (leg.mode.id == "tube" || leg.mode.id == "overground") {
                        let lineDetails = lineIdToInfo(leg.routeOptions[0].lineIdentifier.id);
                        strokeColor = lineDetails.bgColor
                    } else if (leg.mode.id == "bus") {
                        strokeColor = "#D01A1E"
                    }

                    return (
                        <Polyline
                            key={index}
                            coordinates={JSON.parse(leg.path.lineString).map(([lat, lon]) => ({
                                latitude: lat,
                                longitude: lon,
                            }))}
                            strokeColors={[strokeColor]} // array with one solid color
                            strokeWidth={5}
                            geodesic={false}
                        />
                    )
                })}
            </MapView>

            <ListView title={"Instructions"} style={{ marginTop: 20 }}>
                {legs.map((leg, index) => {
                    const showStops = leg.mode.name !== 'walking';
                    const isExpanded = expandedLegs[index] || false;
                    const stopPoints = leg.path?.stopPoints || [];
                    const visibleStops = isExpanded ? stopPoints : stopPoints.slice(0, 0);
                    const remainingCount = stopPoints.length - 3;
                    console.log(leg.mode.id)
                    if (leg.mode.id == 'elizabeth-line') {
                        console.log(leg)
                    }
                    return (
                        <ListItem key={index}>
                            <TheamedText style={{ fontSize: 18, fontWeight: '600', marginBottom: 6 }}>
                                {modesToInfo(leg.mode.id).emoji} {leg.instruction.summary}
                            </TheamedText>

                            <TheamedText style={{ marginBottom: 6, fontSize: 16 }}>
                                🕘 {leg.duration} Min
                                {showStops ? ` | 🚏 ${stopPoints.length} Stops` : ''}
                            </TheamedText>

                            <TheamedText>📍 From {leg.departurePoint.commonName}</TheamedText>
                            <TheamedText style={{ marginBottom: 6 }}>🎯 To {leg.arrivalPoint.commonName}</TheamedText>

                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 }}>
                                {showStops && (
                                    <TouchableOpacity
                                        onPress={() =>
                                            router.push({
                                                pathname: '/directions/ViewStops',
                                                params: { route: JSON.stringify(stopPoints) }
                                            })
                                        }
                                        style={{
                                            backgroundColor: "#6849a7",
                                            paddingHorizontal: 10,
                                            paddingVertical: 5,
                                            borderRadius: 20,
                                            marginRight: 8,
                                            marginBottom: 5,
                                        }}
                                    >
                                        <Text style={{ color: "#ffffff" }}>Show Stops</Text>
                                    </TouchableOpacity>
                                )}

                                {!showStops && (
                                    <TouchableOpacity
                                        onPress={() =>
                                            router.push({
                                                pathname: '/directions/ViewSteps',
                                                params: { route: JSON.stringify(leg.instruction) }
                                            })
                                        }
                                        style={{
                                            backgroundColor: "#6849a7",
                                            paddingHorizontal: 10,
                                            paddingVertical: 5,
                                            borderRadius: 20,
                                            marginRight: 8,
                                            marginBottom: 5,
                                        }}
                                    >
                                        <Text style={{ color: "#ffffff" }}>Show Walking Steps</Text>
                                    </TouchableOpacity>
                                )}

                                {(
                                    leg.mode.id === "tube" ||
                                    leg.mode.id === "overground" ||
                                    leg.mode.id === "elizabeth-line" ||
                                    leg.mode.id === "tram" ||
                                    leg.mode.id === "national-rail"
                                ) && leg.departurePoint.naptanId && (
                                        <TouchableOpacity
                                            onPress={() =>
                                                router.push({
                                                    pathname: '/stations/railStation',
                                                    params: { id: leg.departurePoint.naptanId }
                                                })
                                            }
                                            style={{
                                                backgroundColor: "#6849a7",
                                                paddingHorizontal: 10,
                                                paddingVertical: 5,
                                                borderRadius: 20,
                                                marginRight: 8,
                                                marginBottom: 5,
                                            }}
                                        >
                                        <Text style={{ color: "#ffffff" }}>View All Departures</Text>
                                    </TouchableOpacity>
                                )}

                                {
                                    leg.mode.id === "bus" && leg.departurePoint.naptanId && 
                                    (
                                        <TouchableOpacity
                                            onPress={() =>
                                                router.push({
                                                    pathname: '/busStop/stop',
                                                    params: { id: leg.departurePoint.naptanId }
                                                })
                                            }
                                            style={{
                                                backgroundColor: "#6849a7",
                                                paddingHorizontal: 10,
                                                paddingVertical: 5,
                                                borderRadius: 20,
                                                marginRight: 8,
                                                marginBottom: 5,
                                            }}
                                        >
                                         <Text style={{ color: "#ffffff" }}>View All Departures</Text>
                                        </TouchableOpacity>
                                )}
                            </View>



                        </ListItem>
                    );
                })}
            </ListView>
        </ThemedView>
    );
};

export default ViewRoute;

const styles = StyleSheet.create({
    map: {
        width: '100%',
        height: Dimensions.get('window').height / 2,
        borderRadius: 16,
    },
});
