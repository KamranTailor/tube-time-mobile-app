// This is basically your old component, but only with the profile editing stuff.
// Removed the banner + logout/delete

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
                const storedId = await AsyncStorage.getItem('userId');
                const storedAccessToken = await AsyncStorage.getItem('accessToken');
                if (!storedId || !storedAccessToken) {
                    setLoading(false);
                    return;
                }
                const response = await fetch(`https://api.kamrantailor.com/users/${storedId}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-access-token': storedAccessToken,
                    },
                });
                const data = await response.json();
                if (response.ok) {
                    setEmail(data.user?.email || "");
                    setFirstName(data.user?.firstName || "");
                    setLastName(data.user?.lastName || "");
                    setDateOfBirth(data.user?.dateOfBirth ? new Date(data.user.dateOfBirth) : new Date());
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
            case 'dateOfBirth': setDateOfBirth(newValue); break;
        }

        const updates = { [fieldName]: newValue };
        try {
            const storedId = await AsyncStorage.getItem('userId');
            const storedAccessToken = await AsyncStorage.getItem('accessToken');
            if (!storedId || !storedAccessToken) {
                Alert.alert("Not logged in");
                return;
            }
            await fetch(`https://api.kamrantailor.com/users/${storedId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': storedAccessToken,
                },
                body: JSON.stringify(updates),
            });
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
                            <Ionicons name="create-outline" size={20}  color="#007AFF"/>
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
                        onChange={(event, selectedDate) => {
                            if (event.type === 'set' && selectedDate) {
                                setDateOfBirth(selectedDate);
                                handleInputDone('dateOfBirth', selectedDate);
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
            {renderDateOfBirth()}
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
