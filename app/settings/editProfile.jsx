import { StyleSheet, View, TouchableOpacity, useColorScheme, Platform, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';

import TheamedView from '../../components/TheamedView.jsx';
import TheamedText from '../../components/TheamedText.jsx';
import ThemedUiBox from '../../components/ThemedUiBox.jsx';
import TheamedInput from '../../components/TheamedInput.jsx';
import ThemedActivityIndicator from '../../components/TheamedActivatyIndicator.jsx';
import { Colors as colors } from '../../constants/colours.js';
import { getValidAccessToken } from '../../functions/getValidToken.js';

const EditProfile = () => {
    const colorScheme = useColorScheme();
    const theme = colors[colorScheme || 'light'];

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState(new Date());

    const [editingFirstName, setEditingFirstName] = useState(false);
    const [editingLastName, setEditingLastName] = useState(false);
    const [editingEmail, setEditingEmail] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const init = async () => {
            try {
                // Load DOB locally only
                const storedDob = await AsyncStorage.getItem('dateOfBirth');
                if (storedDob) {
                    setDateOfBirth(new Date(storedDob));
                }

                const token = await getValidAccessToken();
                if (!token) {
                    setLoading(false);
                    return;
                }

                const response = await fetch(`https://api.kamrantailor.com/v1/auth/me`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        authorization: `Bearer ${token}`,
                    },
                });

                const data = await response.json();

                if (response.ok) {
                    setEmail(data.email || "");
                    setFirstName(data.firstName || "");
                    setLastName(data.lastName || "");
                }

                setLoading(false);
            } catch (error) {
                console.error('Error fetching user:', error);
                setLoading(false);
            }
        };

        init();
    }, []);

    const handleInputDone = async (fieldName, newValue) => {
        switch (fieldName) {
            case 'firstName': setFirstName(newValue); break;
            case 'lastName': setLastName(newValue); break;
            case 'email': setEmail(newValue); break;
        }

        try {
            const token = await getValidAccessToken();
            if (!token) {
                Alert.alert("Not logged in");
                return;
            }

            const response = await fetch(`https://api.kamrantailor.com/v1/auth/me`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ [fieldName]: newValue }),
            });

            if (!response.ok) {
                throw new Error("Update failed");
            }

            toggleEdit(fieldName);
        } catch (error) {
            console.error("Update failed:", error);
            Alert.alert("Update failed");
        }
    };

    const toggleEdit = (field) => {
        switch (field) {
            case 'firstName': setEditingFirstName(!editingFirstName); break;
            case 'lastName': setEditingLastName(!editingLastName); break;
            case 'email': setEditingEmail(!editingEmail); break;
        }
    };

    const renderField = (label, value, editing, fieldName) => (
        <>
            <TheamedText style={styles.label}>{label}</TheamedText>
            <ThemedUiBox style={styles.box}>
                {editing ? (
                    <TheamedInput
                        defaultValue={value}
                        keyboardType={fieldName === "email" ? "email-address" : "default"}
                        returnKeyType="done"
                        autoFocus
                        onBlur={(e) => handleInputDone(fieldName, e.nativeEvent.text)}
                        onSubmitEditing={(e) => handleInputDone(fieldName, e.nativeEvent.text)}
                    />
                ) : (
                    <View style={styles.row}>
                        <TheamedText style={styles.value}>{value}</TheamedText>
                        <TouchableOpacity onPress={() => toggleEdit(fieldName)}>
                            <Ionicons name="create-outline" size={20} color="#007AFF" />
                        </TouchableOpacity>
                    </View>
                )}
            </ThemedUiBox>
        </>
    );

    const renderDateOfBirth = () => (
        <>
            <TheamedText style={styles.label}>📅 Date of Birth</TheamedText>
            <ThemedUiBox style={styles.box}>
                <TouchableOpacity onPress={() => setShowDatePicker(!showDatePicker)}>
                    <View style={styles.row}>
                        <TheamedText style={styles.value}>
                            {dateOfBirth ? dateOfBirth.toLocaleDateString() : ""}
                        </TheamedText>
                        <Ionicons
                            name={showDatePicker ? 'checkmark-circle' : 'calendar'}
                            size={24}
                            color={showDatePicker ? '#00FF00' : "#007AFF"}
                        />
                    </View>
                </TouchableOpacity>

                {showDatePicker && (
                    <DateTimePicker
                        value={dateOfBirth || new Date()}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={async (event, selectedDate) => {
                            if (event.type === 'set' && selectedDate) {
                                setDateOfBirth(selectedDate);
                                await AsyncStorage.setItem(
                                    'dateOfBirth',
                                    selectedDate.toISOString()
                                );
                            }

                            if (Platform.OS !== 'ios') setShowDatePicker(false);
                        }}
                    />
                )}
            </ThemedUiBox>
        </>
    );

    if (loading) {
        return (
            <TheamedView>
                <ThemedActivityIndicator />
            </TheamedView>
        );
    }

    return (
        <TheamedView safe={false}>
            {renderField("👤 First Name", firstName, editingFirstName, "firstName")}
            {renderField("👤 Last Name", lastName, editingLastName, "lastName")}
            {renderField("📧 Email", email, editingEmail, "email")}
        </TheamedView>
    );
};

export default EditProfile;

const styles = StyleSheet.create({
    label: {
        fontWeight: "600",
        fontSize: 16,
        marginBottom: 5,
        marginTop: 10,
        marginLeft: 10,
    },
    value: {
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    box: {
        marginBottom: 10,
    },
});
