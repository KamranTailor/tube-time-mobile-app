import { StyleSheet, View, TouchableOpacity, useColorScheme, Platform, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import TheamedView from '../../components/TheamedView';
import TheamedText from '../../components/TheamedText';
import ThemedUiBox from '../../components/ThemedUiBox';
import TheamedInput from '../../components/TheamedInput';
import { Ionicons } from '@expo/vector-icons';
import { Colors as colors } from '../../constants/colours.js';
import DateTimePicker from '@react-native-community/datetimepicker';
import ThemedActivityIndicator from '../../components/TheamedActivatyIndicator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ListItem, ListView } from '../../components/ListView';
import { useRouter } from 'expo-router';

const Settings = () => {
    const colorScheme = useColorScheme();
    const theme = colors[colorScheme || 'light'];
    const router = useRouter();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState(new Date()); // ✅ ensure initialized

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
                    Alert.alert("Erorr finding propertys")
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
                if (!response.ok) {
                    Alert.alert("Error Fetching Data");
                    console.error('Error:', data.error);
                    return;
                }

                if (!data.user?.email && !data.user?.firstName && !data.user?.lastName && !data.user?.dateOfBirth) {
                    Alert.alert("Error Fetching Data");
                    return;
                }

                setEmail(data.user.email || "");
                setFirstName(data.user.firstName || "");
                setLastName(data.user.lastName || "");
                setDateOfBirth(data.user.dateOfBirth ? new Date(data.user.dateOfBirth) : new Date());

                setLoading(false);
            } catch (error) {
                Alert.alert("Error Fetching Data");
                console.error('Error updating user:', error);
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
                console.warn("⚠ Missing userId or accessToken in AsyncStorage");
                Alert.alert("Not logged in");
                return;
            }

            const response = await fetch(`https://api.kamrantailor.com/users/${storedId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': storedAccessToken,
                },
                body: JSON.stringify(updates),
            });

            const data = await response.json().catch(() => ({})); // ✅ avoid crash

            if (!response.ok) {
                console.error("❌ Update failed:", data.error || "Unknown error");
                Alert.alert("Update failed", data.error || "Unknown error");
            } else {
                toggleEdit(fieldName);
            }
        } catch (error) {
            console.error("🔥 Unexpected error in handleInputDone:", error);
            Alert.alert("Update failed", error.message);
        }
    };

    const toggleEdit = (field) => {
        switch (field) {
            case 'firstName': setEditingFirstName(!editingFirstName); break;
            case 'lastName': setEditingLastName(!editingLastName); break;
            case 'email': setEditingEmail(!editingEmail); break;
        }
    };

    const deleteUser = async () => {
        try {
            const storedId = await AsyncStorage.getItem('userId');
            const storedAccessToken = await AsyncStorage.getItem('accessToken');

            if (!storedId?.trim() || !storedAccessToken?.trim()) {
                console.warn("⚠ Missing userId or accessToken in AsyncStorage");
                Alert.alert("Not logged in");
                return;
            }

            const response = await fetch(`https://api.kamrantailor.com/users/${storedId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': storedAccessToken,
                },
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                Alert.alert("Failed to delete account", data.error || "");
            } else {
                await AsyncStorage.clear();
                router.replace('/');
            }
        } catch (e) {
            console.log(e);
            Alert.alert("Failed to delete account");
        }
    };

    const logoutUser = async () => {
        try {
            await AsyncStorage.clear();
            router.replace('/');
        } catch (e) {
            Alert.alert('Failed to Logout');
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
                            <Ionicons name="create-outline" size={20} color={theme.iconColorFocused} />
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
                            color={showDatePicker ? '#00FF00' : theme.iconColorFocused}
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
        <TheamedView>
            <ThemedUiBox style={[styles.box, styles.initialsContainer]}>
                <View style={styles.initialsCircle}>
                    <TheamedText style={styles.initialsText}>
                        {firstName.charAt(0)}{lastName.charAt(0)}
                    </TheamedText>
                </View>
                <View style={styles.nameContainer}>
                    <TheamedText style={styles.nameText}>{firstName} {lastName}</TheamedText>
                    <TheamedText style={{ marginTop: 1, fontSize: 16 }}>Tube Time User</TheamedText>
                </View>
            </ThemedUiBox>

            {renderField("First Name", firstName, editingFirstName, "firstName")}
            {renderField("Last Name", lastName, editingLastName, "lastName")}
            {renderField("Email", email, editingEmail, "email")}
            {renderDateOfBirth()}

            <ListView disableItemMargin>
                <TouchableOpacity onPress={logoutUser}>
                    <ListItem horizontal>
                        <TheamedText style={{ flex: 1, fontWeight: "600", fontSize: 16 }}>Logout</TheamedText>
                        <Ionicons name="arrow-forward-circle" size={25} color="#FF0000" />
                    </ListItem>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() =>
                        Alert.alert(
                            'Confirm',
                            'Are you sure you want to delete your account?',
                            [
                                { text: 'No', onPress: () => console.log('User pressed No') },
                                { text: 'Yes', onPress: () => deleteUser() },
                            ],
                            { cancelable: false }
                        )
                    }
                >
                    <ListItem horizontal>
                        <TheamedText style={{ flex: 1, fontWeight: "600", fontSize: 16 }}>Delete Account</TheamedText>
                        <Ionicons name="close-circle" size={25} color="#FF0000" />
                    </ListItem>
                </TouchableOpacity>
            </ListView>
        </TheamedView>
    );
};

export default Settings;

const styles = StyleSheet.create({
    initialsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
    },
    initialsCircle: {
        width: 75,
        height: 75,
        borderRadius: 50,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    initialsText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 30,
    },
    nameContainer: {
        flexDirection: 'column',
    },
    nameText: {
        fontSize: 25,
        fontWeight: "600", // ✅ string, not number
    },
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
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 15,
        paddingVertical: 12,
    },
});
