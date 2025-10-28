import React, { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Alert, useColorScheme } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import TheamedView from '../../components/TheamedView.jsx';
import TheamedText from '../../components/TheamedText.jsx';
import TheamedInput from '../../components/TheamedInput.jsx';
import TheamedActivatyIndicator from '../../components/TheamedActivatyIndicator.jsx';
import { Colors as colors } from '../../constants/colours.js';
import * as Location from 'expo-location';
import { getUserHomeLocation, getUserWorkLocation } from '../../functions/getLocation.js';
import { ListItem, ListView } from '../../components/ListView.jsx';

const EnterLocation = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const colorScheme = useColorScheme();
    const theme = colors[colorScheme || 'light'];

    const selectorKey = params?.selectorKey;
    const [isFocused, setIsFocused] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [locations, setLocations] = useState([]);

    const returnLocation = (lat, lon, label) => {
        const selectorKey = params?.selectorKey;
        if (!selectorKey) return;

        // ✅ Keep From/To + Timing data
        const safeParams = {
            from: params.from,
            to: params.to,
            selectedDate: params.selectedDate,
            timeType: params.timeType,
        };

        safeParams[selectorKey] = JSON.stringify({
            selectorKey,
            value: { lat, lon },
            label
        });

        router.replace({
            pathname: '/(core)/directions',
            params: safeParams,
        });
    };

    const handleLocationSubmit = async (location) => {
        if (!location || location.trim() === '') return;
        try {
            setLoading(true);
            const response = await fetch('https://api.kamrantailor.com/tubeTime/directions/location', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ location }),
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(data?.message || 'Failed fetching location');
            }

            setLoading(false);
            if (data.data) {
                setLocations(data.data);
            } else {
                throw new Error('No locations found');
            }
            

        } catch (error) {
            setLoading(false);
            Alert.alert('Error', 'Failed fetching location');
            console.log('Error fetching location:', error);
        }
    };

    const getUserLocation = async () => {
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission denied', 'Location permission is required.');
                return null;
            }
            let userLocation = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = userLocation?.coords || {};
            if (!latitude || !longitude) return null;
            return { latitude, longitude };
        } catch (error) {
            Alert.alert('Error', error.message);
            return null;
        }
    };

    if (loading) {
        return (
            <TheamedView safe={false} style={{ justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                <TheamedActivatyIndicator />
            </TheamedView>
        );
    }

    if (error) {
        return (
            <TheamedView safe={false} style={{ justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                <TheamedText>Error loading location. Please try again.</TheamedText>
            </TheamedView>
        );
    }

    return (
        <TheamedView safe={false}>
            <TheamedInput
                placeholder="Search for a Location!"
                returnKeyType="search"
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onEndEditing={(e) => {
                    const loc = e?.nativeEvent?.text || '';
                    if (loc !== '') {
                        handleLocationSubmit(loc);
                    }
                }}
            />

            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {/* My Location */}
                <TouchableOpacity
                    style={[styles.locationShortcuts, { backgroundColor: theme.uiBackground }]}
                    onPress={async () => {
                        const coords = await getUserLocation();
                        if (!coords) return;
                        const { latitude, longitude } = coords;
                        returnLocation(latitude, longitude, '🧭 Your Location');
                    }}
                >
                    <TheamedText>🧭 My Location</TheamedText>
                </TouchableOpacity>

                {/* Home */}
                <TouchableOpacity
                    style={[styles.locationShortcuts, { backgroundColor: theme.uiBackground }]}
                    onPress={() => {
                        //const home = getUserHomeLocation();
                        //if (!home?.latitude || !home?.longitude) {
                        Alert.alert('Comming Soon', 'Home location feature is coming soon!');
                        return;
                        //}
                        //returnLocation(home.latitude, home.longitude, '🏠 Home');
                    }}
                >
                    <TheamedText>🏠 Home</TheamedText>
                </TouchableOpacity>

                {/* Work */}
                <TouchableOpacity
                    style={[styles.locationShortcuts, { backgroundColor: theme.uiBackground }]}
                    onPress={() => {
                        //const work = getUserWorkLocation();
                        //if (!work?.latitude || !work?.longitude) {
                        Alert.alert('Comming Soon', 'Work location feature is coming soon!');
                        return;
                        //}
                        //returnLocation(work.latitude, work.longitude, '🏢 Work');
                    }}
                >
                    <TheamedText>🏢 Work</TheamedText>
                </TouchableOpacity>
            </View>

            {(!locations || locations.length === 0) && (
                <TheamedText style={{ marginTop: 10 }}>No Results Found</TheamedText>
            )}

            {locations.length > 0 && (
                <TheamedText style={{ marginTop: 10 }}>Showing {locations.length} Results</TheamedText>
            )}

            <ListView style={{ marginTop: 5 }}>
                {locations.map((loc, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={() => {
                            returnLocation(loc.place.lat, loc.place.lon, loc.place.commonName);
                        }}
                    >
                        <ListItem>
                            <TheamedText>{loc.place.commonName}</TheamedText>
                        </ListItem>
                    </TouchableOpacity>
                ))}
            </ListView>


        </TheamedView>
    );
};

export default EnterLocation;

const styles = StyleSheet.create({
    locationShortcuts: {
        padding: 10,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        margin: 4,
    },
});
