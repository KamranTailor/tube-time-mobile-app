import { 
    ScrollView, 
    StyleSheet, 
    View, 
    useColorScheme, 
    TouchableOpacity, 
    Alert, 
    Platform 
} from 'react-native';
import React, { useState } from 'react';
import ThemedView from '../../components/TheamedView';
import TheamedText from '../../components/TheamedText';
import Heading from '../../components/Heading';
import TheamedInput from '../../components/TheamedInput';
import { Colors as colors } from '../../constants/colours.js';
import { ListView, ListItem } from '../../components/ListView';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { getUserHomeLocation, getUserWorkLocation } from '../../functions/getLocation.js';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';

const options = ['Leaving Now', 'Set Arrival', 'Set Leaving'];

const Directions = () => {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = colors[colorScheme || 'light'];

    const [from, setFrom] = useState({ value: '', label: '' });
    const [to, setTo] = useState({ value: '', label: '' });
    const [currentSelecting, setCurrentlySelecting] = useState([]);
    const [activeSelector, setActiveSelector] = useState(null); 

    const [loadingSelection, setLoadingSelection] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [timeType, setTimeType] = useState(options[0]);
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [isFromFocused, setIsFromFocused] = useState(false);
    const [isToFocused, setIsToFocused] = useState(false);

    // --- Fetch location suggestions safely ---
    const handleLocationSubmit = async (location, selectorKey) => {
        if (!location || location.trim() === '') return;
        try {
            const response = await fetch('https://api.kamrantailor.com/tubeTime/directions/location', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ location }),
            });

            const data = await response.json().catch(() => null); // protect against bad JSON
            setLoadingSelection(false);
            setActiveSelector(selectorKey);

            if (!response.ok || !data || !data.data) {
                setCurrentlySelecting([]);
                Alert.alert("Error", "Could not fetch location data");
                return;
            }

            setCurrentlySelecting(data.data || []);
        } catch (error) {
            setLoadingSelection(false);
            setCurrentlySelecting([]);
            Alert.alert("Error", "Failed fetching location");
            console.log('Error fetching location:', error);
        }
    };

    // --- Get user location (safe) ---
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

    // --- Submit journey (safe push) ---
    const submitJourny = () => {
        if (!from.value || !to.value) {
            Alert.alert("Missing Info", "Please select both From and To locations.");
            return;
        }

        try {
            router.push({
                pathname: '/(extraPages)/viewDirections',
                params: {
                    from: from.value,
                    to: to.value,
                    selectedDate: selectedDate?.toISOString?.() || new Date().toISOString(),
                    timeType,
                    fromDis: from.label || '',
                    toDis: to.label || ''
                },
            });
        } catch (error) {
            Alert.alert("Error", "Could not navigate to directions page.");
            console.log("Router error:", error);
        }
    };

    // --- Render input box ---
    const renderLocationInput = (label, location, setLocation, selectorKey, isFocused, setIsFocused) => {
        const isSelecting = activeSelector === selectorKey;
        const isUnselected = !location.value && !isSelecting;
        const isChosen = location.value && !isSelecting;

        return (
            <>
                <TheamedText style={styles.boxText}>{label}</TheamedText>

                {(isUnselected || isSelecting) && (
                    <>
                        <TheamedInput
                            placeholder="Enter a Location!"
                            returnKeyType="search"
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            onEndEditing={(e) => {
                                const loc = e?.nativeEvent?.text || '';
                                if (loc !== '') {
                                    setLoadingSelection(true);
                                    handleLocationSubmit(loc, selectorKey);
                                }
                            }}
                        />

                        {/* Shortcuts (show only if typing) */}
                        {isFocused && (
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                {/* My Location */}
                                <TouchableOpacity
                                    style={[styles.locationShortcuts, { backgroundColor: theme.uiBackground }]}
                                    onPress={async () => {
                                        const coords = await getUserLocation();
                                        if (!coords) return;
                                        const { longitude, latitude } = coords;
                                        setLocation({ value: `${latitude},${longitude}`, label: '🧭 Your Location' });
                                        setCurrentlySelecting([]);
                                        setActiveSelector(null);
                                    }}
                                >
                                    <TheamedText>🧭 My Location</TheamedText>
                                </TouchableOpacity>

                                {/* Home */}
                                <TouchableOpacity
                                    style={[styles.locationShortcuts, { backgroundColor: theme.uiBackground }]}
                                    onPress={() => {
                                        const { longitude, latitude } = getUserHomeLocation() || {};
                                        if (!longitude || !latitude) {
                                            Alert.alert('Home not set', 'Set home location in settings.');
                                            return;
                                        }
                                        setLocation({ value: `${latitude},${longitude}`, label: '🏠 Home' });
                                        setCurrentlySelecting([]);
                                        setActiveSelector(null);
                                    }}
                                >
                                    <TheamedText>🏠 Home</TheamedText>
                                </TouchableOpacity>

                                {/* Work */}
                                <TouchableOpacity
                                    style={[styles.locationShortcuts, { backgroundColor: theme.uiBackground }]}
                                    onPress={() => {
                                        const { longitude, latitude } = getUserWorkLocation() || {};
                                        if (!longitude || !latitude) {
                                            Alert.alert('Work not set', 'Set work location in settings.');
                                            return;
                                        }
                                        setLocation({ value: `${latitude},${longitude}`, label: '🏢 Work' });
                                        setCurrentlySelecting([]);
                                        setActiveSelector(null);
                                    }}
                                >
                                    <TheamedText>🏢 Work</TheamedText>
                                </TouchableOpacity>
                            </View>
                        )}
                    </>
                )}

                {/* Show search results */}
                {isSelecting && (
                    <ScrollView style={{ maxHeight: 300, marginTop: 10 }}>
                        <ListView title="Select a Location:">
                            {loadingSelection && <ListItem><TheamedText>Loading...</TheamedText></ListItem>}
                            {!loadingSelection && currentSelecting.length === 0 && (
                                <ListItem><TheamedText>No results</TheamedText></ListItem>
                            )}
                            {currentSelecting.map((option, idx) => (
                                <TouchableOpacity
                                    key={idx}
                                    onPress={() => {
                                        if (!option?.place?.commonName || !option?.parameterValue) return;
                                        setLocation({
                                            value: option.parameterValue,
                                            label: option.place.commonName,
                                        });
                                        setCurrentlySelecting([]);
                                        setActiveSelector(null);
                                    }}
                                >
                                    <ListItem>
                                        <View style={styles.row}>
                                            <TheamedText style={styles.textContainer}>
                                                {option?.place?.commonName || "Unknown"}
                                            </TheamedText>
                                            <Ionicons name="location-outline" size={20} color={theme.text} />
                                        </View>
                                    </ListItem>
                                </TouchableOpacity>
                            ))}
                        </ListView>
                    </ScrollView>
                )}

                {/* Show chosen */}
                {isChosen && (
                    <View style={[styles.box, { backgroundColor: theme.uiBackground }]}>
                        <TouchableOpacity
                            style={styles.row}
                            onPress={() => {
                                setActiveSelector(selectorKey);
                                setCurrentlySelecting([]);
                            }}
                        >
                            <TheamedText style={[styles.locationText, styles.textContainer]}>
                                {location.label}
                            </TheamedText>
                            <Ionicons name="create-outline" size={20} color={theme.text} />
                        </TouchableOpacity>
                    </View>
                )}
            </>
        );
    };

    return (
        <ThemedView>
            <Heading>🚏 Directions</Heading>

            {renderLocationInput('📍 From:', from, setFrom, 'from', isFromFocused, setIsFromFocused)}
            {renderLocationInput('🎯 To:', to, setTo, 'to', isToFocused, setIsToFocused)}

            <TheamedText style={styles.boxText}>🕘 Timing</TheamedText>

            {/* Timing options */}
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginVertical: 10 }}>
                {options.map((option) => (
                    <TouchableOpacity
                        key={option}
                        onPress={() => {
                            setTimeType(option);
                            setShowDatePicker(false);
                        }}
                        style={{
                            flex: 1,
                            paddingVertical: 10,
                            marginRight: 4,
                            borderWidth: 1,
                            borderColor: theme.sectionDivider,
                            borderRadius: 6,
                            backgroundColor: timeType === option ? theme.uiBackground : 'transparent',
                            alignItems: 'center',
                        }}
                    >
                        <TheamedText style={{ color: timeType === option ? theme.background : theme.text }}>
                            {option}
                        </TheamedText>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Date picker */}
            {(timeType === 'Set Arrival' || timeType === 'Set Leaving') && (
                <>
                    <TouchableOpacity
                        style={[styles.box, styles.row, { backgroundColor: theme.uiBackground }]}
                        onPress={() => setShowDatePicker(!showDatePicker)}
                    >
                        <TheamedText style={[styles.locationText, styles.textContainer]}>
                            {selectedDate?.toLocaleString?.() || "Pick a date"}
                        </TheamedText>
                        <Ionicons
                            name={showDatePicker ? 'checkmark-circle' : 'calendar'}
                            size={24}
                            color={showDatePicker ? '#00FF00' : theme.text}
                        />
                    </TouchableOpacity>

                    {showDatePicker && (
                        <DateTimePicker
                            value={selectedDate || new Date()}
                            mode="datetime"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(event, date) => {
                                if (event.type === 'set' && date) {
                                    setSelectedDate(date);
                                }
                                if (Platform.OS !== 'ios') setShowDatePicker(false);
                            }}
                        />
                    )}
                </>
            )}

            {/* Submit */}
            <View style={styles.sumbitContainer}>
                <TouchableOpacity
                    style={[styles.sumbmitButton, { backgroundColor: theme.uiBackground }]}
                    onPress={() => submitJourny()}
                >
                    <TheamedText>Get Directions</TheamedText>
                </TouchableOpacity>
            </View>
        </ThemedView>
    );
};

export default Directions;

const styles = StyleSheet.create({
    box: {
        padding: 16,
        borderRadius: 10,
        maxWidth: '100%',
        marginTop: 5
    },
    boxText: {
        marginTop: 20,
        fontSize: 18,
        marginLeft: 10,
        fontWeight: '600'
    },
    locationText: {
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    textContainer: {
        flexShrink: 1,
        marginRight: 8,
    },
    locationShortcuts: {
        padding: 10,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        margin: 2.5,
    },
    sumbitContainer: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 20
    },
    sumbmitButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    }
});
