import { Alert, StyleSheet, Text, TouchableOpacity, View, useColorScheme, Dimensions } from 'react-native'
import ThemedView from '../../components/TheamedView'
import TheamedText from '../../components/TheamedText'
import Heading from '../../components/Heading'
import ThemedUiBox from '../../components/ThemedUiBox'
import { useState, useEffect } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router';
import ThemedActivityIndicator from '../../components/TheamedActivatyIndicator'
import StationCard from '../../components/StationCard'
import lineIdToInfo from '../../functions/lineIdToInfo';
import { ListItem, ListView } from '../../components/ListView'
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Callout } from 'react-native-maps'
import * as Location from 'expo-location'
import { darkMapStyle } from '../../constants/darkMapStyle.js'
import { Colors as colors } from '../../constants/colours.js'

const railStation = () => {
    const params = useLocalSearchParams();
    const id = params.id

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    const colorScheme = useColorScheme()
    const router = useRouter();

    useEffect(() => {
        const getData = async () => {
            try {
                const response = await fetch(`https://api.kamrantailor.com/tubetime/station/${id}`);
                if (!response.ok) {
                    Alert.alert("Error Fetching Data.");
                    return;
                }
                const json = await response.json();
                setData(json?.station || null);
                setLoading(false);
            } catch (err) {
                Alert.alert("Error Fetching Data", err.message || "Unknown error");
            }
        }
        getData();
    }, [id]);

    if (loading) {
        return (
            <ThemedView safe={false}>
                <ThemedActivityIndicator />
            </ThemedView>
        )
    }

    if (!data) {
        return (
            <ThemedView safe={false}>
                <Heading>Error</Heading>
                <TheamedText>Unable to load station data.</TheamedText>
            </ThemedView>
        )
    }

    return (
        <ThemedView safe={false}>
            <Heading style={{ marginBottom: 10 }}>{data.name || "Unknown Station"}</Heading>

            {/* Lines */}
            <ThemedUiBox style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {Array.isArray(data.lines) && data.lines.length > 0 ? (
                    data.lines.map((line, index) => {
                        try {
                            const { bgColor, fgColor, shortHand } = lineIdToInfo(line);
                            return (
                                <View
                                    key={line || index}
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
                                    <Text style={{ color: fgColor, fontWeight: 'bold' }}>
                                        {shortHand}
                                    </Text>
                                </View>
                            );
                        } catch {
                            return null;
                        }
                    })
                ) : (
                    <TheamedText>No TFL Rail Services</TheamedText>
                )}
            </ThemedUiBox>

            {/* Map */}
            {typeof data.lat === "number" && typeof data.lon === "number" && (
                <View style={styles.mapContainer}>
                    <MapView
                        style={styles.map}
                        provider="google"
                        customMapStyle={colorScheme === 'dark' ? darkMapStyle : [
                            {
                                featureType: 'transit',
                                elementType: 'labels',
                                stylers: [{ visibility: 'off' }],
                            }
                        ]}
                        region={{
                            latitude: data.lat || 51.5072,
                            longitude: data.lon || -0.1276,
                            latitudeDelta: 0.09,
                            longitudeDelta: 0.09,
                        }}
                    >
                        <Marker coordinate={{ latitude: data.lat, longitude: data.lon }}>
                            <Callout>
                                <Text>{data.name || "Station"}</Text>
                            </Callout>
                        </Marker>
                    </MapView>
                </View>
            )}

            {/* National Rail Departures */}
            {data.nationalRailData?.services?.length > 0 && (
                <ListView title={"Rail Departures"} style={{ marginTop: 20 }}>
                    {data.nationalRailData.services.slice(0, 3).map((train, index) => {
                        const dep = train.locationDetail?.realtimeDeparture;
                        let formattedDep = "Unknown";
                        if (dep && dep.length >= 4) {
                            try {
                                const hours = parseInt(dep.slice(0, 2), 10);
                                const minutes = dep.slice(2, 4);
                                formattedDep = `${hours}:${minutes}`;
                            } catch {
                                formattedDep = dep;
                            }
                        }

                        return (
                            <ListItem key={index}>
                                <View style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: 5,
                                    width: '100%'
                                }}>
                                    <TheamedText style={{ fontSize: 20, fontWeight: '600' }}>
                                        {formattedDep}
                                    </TheamedText>
                                    <TheamedText style={{ fontSize: 16 }}>
                                        🚏Platform {train.locationDetail?.platform || "-"}
                                    </TheamedText>
                                </View>
                                <TheamedText style={{ fontSize: 16, marginTop: 3 }}>
                                    📍 From: {train.locationDetail?.origin?.[0]?.description || "Unknown"}
                                </TheamedText>
                                <TheamedText style={{ fontSize: 16, marginTop: 1 }}>
                                    🎯 To: {train.locationDetail?.destination?.[0]?.description || "Unknown"}
                                </TheamedText>
                                <TheamedText style={{ fontSize: 14, marginTop: 5 }}>
                                    🚂 {train.atocName || "Train"} Service
                                </TheamedText>
                            </ListItem>
                        )
                    })}
                    <TouchableOpacity
                        onPress={() => router.push({
                            pathname: '/stations/fullArrivals',
                            params: { id: id, line: "national-rail" }
                        })}
                    >
                        <ListItem horizontal>
                            <TheamedText style={{ flex: 1, fontWeight: "600", fontSize: 16 }}>View All</TheamedText>
                            <Ionicons name="arrow-forward-circle" size={25} color="#6849a7" />
                        </ListItem>
                    </TouchableOpacity>
                </ListView>
            )}

            {/* TFL Arrivals */}
            {Array.isArray(data.tflData) && data.tflData.map((line, index) => {
                if (
                    line.lineId !== "elizabeth"
                    && line.lineId !== "windrush"
                    && line.lineId !== "weaver"
                    && line.lineId !== "suffragette"
                    && line.lineId !== "mildmay"
                    && line.lineId !== "lioness"
                    && line.lineId !== "liberty"
                ) {
                    const lineInfo = lineIdToInfo(line.lineId);
                    return (
                        <ListView key={index} title={lineInfo.name} style={{ marginTop: 20 }}>
                            {line.trains?.slice(0, 2).map((train, idx) => (
                                <ListItem key={idx}>
                                    <TheamedText style={{ fontSize: 20, fontWeight: '600' }}>
                                        {typeof train.timeToStation === "number"
                                            ? train.timeToStation < 60
                                                ? "DUE"
                                                : `${Math.floor(train.timeToStation / 60)} min`
                                            : "Unknown"}
                                    </TheamedText>
                                    <TheamedText style={{ fontSize: 16, marginTop: 1 }}>
                                        🎯 To: {train.destinationName || "Unknown"}
                                    </TheamedText>
                                    <TheamedText style={{ fontSize: 16, marginTop: 4 }}>
                                        🚏Platform: {train.platformName || "-"}
                                    </TheamedText>
                                </ListItem>
                            ))}
                            <TouchableOpacity
                                onPress={() => router.push({
                                    pathname: '/stations/tubeArrivals',
                                    params: { id: id, line: line.lineId }
                                })}
                            >
                                <ListItem horizontal>
                                    <TheamedText style={{ flex: 1, fontWeight: "600", fontSize: 16 }}>View All</TheamedText>
                                    <Ionicons name="arrow-forward-circle" size={25} color={lineInfo.bgColor} />
                                </ListItem>
                            </TouchableOpacity>
                        </ListView>
                    )
                }
                return null;
            })}

            <TheamedText style={{ marginTop: 10, marginBottom: 30, marginLeft: 10 }}>
                Data Provided by TFL & Realtime Trains
            </TheamedText>
        </ThemedView>
    )
}

export default railStation

const styles = StyleSheet.create({
    map: {
        width: Dimensions.get('window').width - 45,
        height: Dimensions.get('window').width - 140,
        alignSelf: 'center',
        marginTop: 20,
        borderRadius: 15,
    }
})
