import {
    StyleSheet,
    View,
    TouchableOpacity,
    Alert,
    Platform,
    useColorScheme
} from 'react-native';
import React, { useState, useEffect } from 'react';
import ThemedView from '../../components/TheamedView';
import TheamedText from '../../components/TheamedText';
import Heading from '../../components/Heading';
import { Colors as colors } from '../../constants/colours.js';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter, useLocalSearchParams } from 'expo-router';

const options = ['Leaving Now', 'Set Arrival', 'Set Leaving'];

const Directions = () => {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = colors[colorScheme || 'light'];
    const params = useLocalSearchParams();

    const [from, setFrom] = useState({ value: {}, label: '' });
    const [to, setTo] = useState({ value: {}, label: '' });
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [timeType, setTimeType] = useState(options[0]);
    const [showDatePicker, setShowDatePicker] = useState(false);

    // ✅ Parse and restore From/To locations
    useEffect(() => {
        try {
            if (params?.from) {
                const parsedFrom =
                    typeof params.from === 'string'
                        ? JSON.parse(params.from)
                        : params.from;

                setFrom({
                    value: parsedFrom?.value || {},
                    label: parsedFrom?.label || ''
                });
            }

            if (params?.to) {
                const parsedTo =
                    typeof params.to === 'string'
                        ? JSON.parse(params.to)
                        : params.to;

                setTo({
                    value: parsedTo?.value || {},
                    label: parsedTo?.label || ''
                });
            }
        } catch (err) {
            console.log('Error parsing params:', err);
        }
    }, [params.from, params.to]);

    // ✅ Restore timing info when returning
    useEffect(() => {
        if (params?.selectedDate) {
            const parsedDate = new Date(params.selectedDate);
            if (!isNaN(parsedDate)) setSelectedDate(parsedDate);
        }

        if (params?.timeType && options.includes(params.timeType)) {
            setTimeType(params.timeType);
        }
    }, [params.selectedDate, params.timeType]);

    // 🧭 Navigate to EnterLocation and preserve timing info
    const openLocationSelector = (selectorKey) => {
        router.push({
            pathname: '/directions/enterLocation',
            params: { 
                ...params,
                selectorKey,
                selectedDate: selectedDate?.toISOString?.() || new Date().toISOString(),
                timeType
            },
        });
    };

    // ✅ Navigate to viewDirections page
    const submitJourny = () => {
        if (!from.value?.lat || !from.value?.lon || !to.value?.lat || !to.value?.lon) {
            Alert.alert("Missing Info", "Please select both From and To locations.");
            return;
        }

        try {
            router.push({
                pathname: '/directions/viewDirections',
                params: {
                    fromLat: from.value.lat,
                    fromLon: from.value.lon,
                    toLat: to.value.lat,
                    toLon: to.value.lon,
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

    const renderLocationInput = (label, location, selectorKey) => (
        <>
            <TheamedText style={styles.boxText}>{label}</TheamedText>
            <TouchableOpacity
                style={[styles.box, styles.row, { backgroundColor: theme.uiBackground }]}
                onPress={() => openLocationSelector(selectorKey)}
            >
                <TheamedText style={[styles.locationText, styles.textContainer]}>
                    {location.label || 'Select a location'}
                </TheamedText>
                <Ionicons name="create-outline" size={20} color={theme.text} />
            </TouchableOpacity>
        </>
    );

    return (
        <ThemedView>
            <Heading>🚏 Directions</Heading>

            {renderLocationInput('📍 From:', from, 'from')}
            {renderLocationInput('🎯 To:', to, 'to')}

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
                    onPress={submitJourny}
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
