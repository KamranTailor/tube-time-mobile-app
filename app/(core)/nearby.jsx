import React, { useEffect, useState } from 'react'
import { Alert, Dimensions, StyleSheet, View, Text, Image, TouchableOpacity, useColorScheme } from 'react-native'
import MapView, { Marker, Callout } from 'react-native-maps'
import * as Location from 'expo-location'
import Heading from '../../components/Heading'
import ThemedView from '../../components/TheamedView'
import ThemedActivityIndicator from '../../components/TheamedActivatyIndicator'
import { useNavigation } from '@react-navigation/native'
import { ListItem, ListView } from '../../components/ListView'
import TheamedText from '../../components/TheamedText'
import { darkMapStyle } from '../../constants/darkMapStyle.js'
import { Colors as colors } from '../../constants/colours.js'
import { useRouter } from 'expo-router';

const Nearby = () => {
    const [location, setLocation] = useState(null)
    const [loading, setLoading] = useState(false)
    const [stations, setStations] = useState([])
    const [busStops, setBusStops] = useState([])
    const [visibleCount, setVisibleCount] = useState(5)

    const navigation = useNavigation()
    const router = useRouter();
    const colorScheme = useColorScheme()

    const handleShowMore = () => {
        setVisibleCount(prev => Math.min(prev + 5, busStops.length))
    }

    const handleShowLess = () => {
        setVisibleCount(prev => Math.max(prev - 5, 5))
    }

    const busStopLetter = (letter, showDash = true) => {
        if (!letter) return '';

        const dash = showDash ? ' - ' : '';

        switch (letter) {
            case '->S': return `Southbound${dash}`;
            case '->N': return `Northbound${dash}`;
            case '->E': return `Eastbound${dash}`;
            case '->W': return `Westbound${dash}`;
            case '->SE': return `Southeastbound${dash}`;
            case '->SW': return `Southwestbound${dash}`;
            case '->NE': return `Northeastbound${dash}`;
            case '->NW': return `Northwestbound${dash}`;
            case undefined: return '';
            default: return `Stop ${letter}${dash}`;
        }
    };

    useEffect(() => {
        const getUserLocation = async () => {
            setLoading(true)
            try {
                let { status } = await Location.requestForegroundPermissionsAsync()
                if (status !== 'granted') {
                    Alert.alert('Permission denied', 'Location permission is required to get nearby stations')
                    setLoading(false)
                    return
                }

                let userLocation = await Location.getCurrentPositionAsync({})
                const { latitude, longitude } = userLocation.coords || {}
                if (latitude && longitude) {
                    setLocation({ latitude, longitude })
                    await sendLocation(latitude, longitude)
                }
            } catch (error) {
                Alert.alert('Error', error?.message || 'Something went wrong getting location')
            } finally {
                setLoading(false)
            }
        }

        const sendLocation = async (lat, lon) => {
            try {
                const response = await fetch('https://api.kamrantailor.com/tubeTime/nearby', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ lat, lon }),
                })

                const data = await response.json().catch(() => ({}))
                if (!response.ok || !data) {
                    Alert.alert('Error Fetching Data')
                } else {
                    setStations(Array.isArray(data.closestStations) ? data.closestStations : [])
                    setBusStops(Array.isArray(data.nearbyBusStops) ? data.nearbyBusStops : [])
                }
            } catch (error) {
                Alert.alert('Error Fetching Data')
                console.log(error)
            }
        }

        getUserLocation()
    }, [])

    const BusStopMarker = React.memo(({ stop, busStopLetter }) => {
        const router = useRouter();
        if (!stop?.lat || !stop?.lon) return null;

        return (
            <Marker coordinate={{ latitude: stop.lat, longitude: stop.lon }}>
                <Image source={require('../../assets/mapIcons/logoRed.png')} style={{ height: 22, width: 40 }} />
                <Callout tooltip onPress={() => router.push({ pathname: '/busStop/stop', params: { id: stop?.id } })}>
                    <View style={{
                        padding: 10,
                        backgroundColor: '#fff',
                        borderRadius: 15,
                        elevation: 5,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.3,
                        shadowRadius: 5,
                        width: 150,
                    }}>
                        <Text style={{ fontWeight: 'bold', fontSize: 14, marginBottom: 4 }}>
                            🚌 {stop.name || 'Unknown'} ({busStopLetter(stop?.stopLetter, false)})
                        </Text>
                        <Text style={{ fontSize: 12 }}>
                            {stop.distance ? `${Number(stop.distance).toFixed(2)} km` : ''}
                        </Text>
                    </View>
                </Callout>
            </Marker>
        );
    });

    // Memoized Station Marker
    const StationMarker = React.memo(({ station }) => {
        const router = useRouter();
        if (!station?.lat || !station?.lon) return null;

        return (
            <Marker coordinate={{ latitude: station.lat, longitude: station.lon }}>
                <Image source={require('../../assets/mapIcons/logoBlue.png')} style={{ height: 22, width: 40 }} />
                <Callout tooltip onPress={() => router.push({ pathname: '/stations/railStation', params: { id: station?.id } })}>
                    <View style={{
                        padding: 10,
                        backgroundColor: '#fff',
                        borderRadius: 15,
                        elevation: 5,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.3,
                        shadowRadius: 5,
                        width: 150,
                    }}>
                        <Text style={{ fontWeight: 'bold', fontSize: 14, marginBottom: 4 }}>
                            🚂 {station?.name || 'Unknown'}
                        </Text>
                        <Text style={{ fontSize: 12 }}>
                            {station?.distance ? `${Number(station.distance).toFixed(2)} km` : ''}
                        </Text>
                    </View>
                </Callout>
            </Marker>
        );
    });

    if (loading) {
        return (
            <ThemedView>
                <ThemedActivityIndicator />
            </ThemedView>
        )
    }

    return (
        <ThemedView>
            <Heading>📍Near You</Heading>
            <TheamedText style={styles.subText}>Showing Nearby Bus Stops & Railway Stations</TheamedText>

            {location && (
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
                        latitude: location.latitude,
                        longitude: location.longitude,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    }}
                    showsUserLocation
                >
                    {Array.isArray(busStops) && busStops.map((stop, index) => {
                        if (!stop?.lat || !stop?.lon) return null;
                        return (
                            <BusStopMarker key={stop.id} stop={stop} busStopLetter={busStopLetter} />
                        )
                    })}

                    {Array.isArray(stations) && stations.map((station, index) => {
                        if (!station?.lat || !station?.lon) return null
                        return (
                            <StationMarker key={station.id} station={station} />
                        )
                    })}
                </MapView>
            )}

            <ListView title="Nearby Railway Stations">
                {Array.isArray(stations) && stations.map((station, index) => (
                    <TouchableOpacity
                        onPress={() => router.push({
                            pathname: '/stations/railStation',
                            params: { id: station?.id }
                        })}
                        key={`station-list-${index}`}
                    >
                        <ListItem>
                            <TheamedText style={styles.listTitle}>{`🚂 ${station?.name || 'Unknown'}`}</TheamedText>
                            <TheamedText style={styles.listContent}>
                                {station?.distance ? `${Number(station.distance).toFixed(2)} km away` : ''}
                            </TheamedText>
                        </ListItem>
                    </TouchableOpacity>
                ))}
            </ListView>

            <ListView title="Nearby Bus Stops" style={{ marginTop: 30, marginBottom: 30 }}>
                {Array.isArray(busStops) && busStops.slice(0, visibleCount).map((stop, index) => (
                    <TouchableOpacity
                        key={`bus-list-${index}`}
                        onPress={() => router.push({
                            pathname: '/busStop/stop',
                            params: { id: stop?.id }
                        })}
                    >
                        <ListItem>
                            <TheamedText style={styles.listTitle}>{`🚌 ${stop?.name || 'Unknown'}`}</TheamedText>
                            <TheamedText style={styles.listContent}>
                                {busStopLetter(stop?.stopLetter)}
                                {stop?.distance ? `${Number(stop.distance).toFixed(2)} km away` : ''}
                            </TheamedText>
                        </ListItem>
                    </TouchableOpacity>
                ))}

                <ListItem>
                    <View style={{ flexDirection: 'row' }}>
                        {busStops.length > visibleCount && (
                            <TouchableOpacity onPress={handleShowMore} style={{ width: '50%' }}>
                                <Text style={{ color: colors.primary, textAlign: 'center' }}>Show More</Text>
                            </TouchableOpacity>
                        )}

                        {visibleCount > 5 && (
                            <TouchableOpacity onPress={handleShowLess} style={{ width: '50%' }}>
                                <Text style={{ color: colors.primary, textAlign: 'center' }}>Show Less</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </ListItem>
            </ListView>
        </ThemedView>
    )
}

export default Nearby

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        width: Dimensions.get('window').width - 45,
        height: Dimensions.get('window').width - 140,
        alignSelf: 'center',
        marginTop: 20,
        marginBottom: 30,
        borderRadius: 27,
    },
    subText: {
        textAlign: 'center',
        fontSize: 16,
        marginTop: 5,
    },
    calloutContainer: {
        padding: 10,
        backgroundColor: '#fff',
        borderRadius: 15,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        width: 150,
    },
    calloutTitle: {
        fontWeight: 'bold',
        fontSize: 14,
        marginBottom: 4,
    },
    calloutDescription: {
        fontSize: 12,
    },
    listTitle: {
        fontWeight: '600',
        fontSize: 18,
    },
    listContent: {
        fontSize: 15,
    },
})
