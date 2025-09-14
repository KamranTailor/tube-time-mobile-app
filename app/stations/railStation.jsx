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
                const data = await response.json();
                setData(data.station);
                setLoading(false);
            } catch (err) {
                Alert.alert("Error Fetching Data", err.message);
            }
        }
        getData();
    }, [id]); // <-- run only when id changes


    if (loading) {
        return (
            <ThemedView safe={false}>
                <ThemedActivityIndicator />
            </ThemedView>
        )
    }

    return (
        <ThemedView safe={false}>

            <Heading style={{ marginBottom: 10 }}>{data.name}</Heading>

            <ThemedUiBox
                style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                }}
            >
                {data.lines.length === 0 && (
                    <TheamedText>No TFL Rail Services</TheamedText>
                )}
                {data.lines.map((line, index) => {
                    const { bgColor, fgColor, shortHand } = lineIdToInfo(line);
                    return (
                        <View
                            key={line}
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
            </ThemedUiBox>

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
                    region={
                        location && {
                            latitude: data.lat,
                            longitude: data.lon,
                            latitudeDelta: 0.09,
                            longitudeDelta: 0.09,
                        }
                    }
                >
                    <Marker
                        coordinate={{ latitude: data.lat, longitude: data.lon }}
                    />
                </MapView>
            </View>


            {data.nationalRailData && (
                <ListView title={"Rail Departures"} style={{ marginTop: 20 }}>
                    {data.nationalRailData.services.map((train, index) => {
                        if (index < 3) {
                            return (
                                <ListItem key={index}>
                                    <View style={{
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: 5,
                                        width: '100%' // 🔹 Ensure space-between works
                                    }}>
                                        <TheamedText style={{ fontSize: 20, fontWeight: '600' }}>
                                            {(() => {
                                                try {
                                                    const dep = train.locationDetail.realtimeDeparture;
                                                    let hours = parseInt(dep.slice(0, 2), 10);
                                                    const minutes = dep.slice(2, 4);
                                                    return `${hours}:${minutes}`;
                                                } catch (err) {
                                                    return `${train.locationDetail.realtimeDeparture}`;
                                                }
                                            })()}
                                        </TheamedText>

                                        <TheamedText style={{ fontSize: 16 }}>
                                            🚏Platform {train.locationDetail.platformConfirmed ? train.locationDetail.platform : train.locationDetail.platform || "-"}
                                        </TheamedText>
                                    </View>
                                    <TheamedText style={{ fontSize: 16, marginTop: 3 }}>📍 From: {train.locationDetail.origin[0].description}</TheamedText>
                                    <TheamedText style={{ fontSize: 16, marginTop: 1 }}>🎯 To: {train.locationDetail.destination[0].description}</TheamedText>
                                    <TheamedText style={{ fontSize: 14, marginTop: 5 }}>🚂 {train.atocName} Service</TheamedText>
                                </ListItem>
                            )
                        }

                    })}
                    <TouchableOpacity
                        onPress={() => router.push({
                            pathname: '/stations/fullArrivals',
                            params: { 
                                id: id, 
                                line: "national-rail"
                            }
                        })}
                    >
                        <ListItem horizontal>
                            <TheamedText style={{ flex: 1, fontWeight: "600", fontSize: 16 }}>View All</TheamedText>
                            <Ionicons name="arrow-forward-circle" size={25} color="#6849a7" />
                        </ListItem>
                    </TouchableOpacity>
                </ListView>
            )}

            {data.tflData.map((line, index) => {
                if (
                    line.lineId !== "elizabeth"
                    && line.lineId !== "windrush"
                    && line.lineId !== "weaver"
                    && line.lineId !== "suffragette"
                    && line.lineId !== "mildmay"
                    && line.lineId !== "lioness"
                    && line.lineId !== "liberty"
                ) {
                    const lineInfo = lineIdToInfo(line.lineId)
                    return (
                        <ListView key={index} title={lineInfo.name} style={{ marginTop: 20 }}>
                            {line.trains.map((train, index) => {

                                if (index < 2) {
                                    return (
                                        <ListItem key={index}>
                                            <TheamedText style={{ fontSize: 20, fontWeight: '600' }}>
                                                {train.timeToStation < 60
                                                    ? "DUE"
                                                    : `${Math.floor(train.timeToStation / 60)} min`}
                                            </TheamedText>
                                            <TheamedText style={{ fontSize: 16, marginTop: 1 }}>🎯 To: {train.destinationName}</TheamedText>
                                            <TheamedText style={{ fontSize: 16, marginTop: 4 }}>🚏Platform: {train.platformName}</TheamedText>
                                        </ListItem>
                                    )
                                }
                            })}
                            <TouchableOpacity
                                onPress={() => router.push({
                                    pathname: '/stations/tubeArrivals',
                                    params: { 
                                        id: id, 
                                        line: line.lineId
                                    }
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
            })}
            <TheamedText style={{ marginTop: 10, marginBottom: 30, marginLeft: 10 }}>Data Provided by TFL & Realtime Trains</TheamedText>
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