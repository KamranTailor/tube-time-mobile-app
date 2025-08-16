import { StyleSheet, Text, TouchableOpacity, View, Platform, Alert } from 'react-native';
import { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ThemedView from '../../components/TheamedView';
import TheamedText from '../../components/TheamedText';
import Heading from '../../components/Heading';
import TheamedInput from '../../components/TheamedInput';
import ThemedUiBox from '../../components/ThemedUiBox';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

const Register = () => {
    const router = useRouter();

    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const handleRegister = async () => {
        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        const userData = {
            email,
            firstName,
            lastName,
            password,
            dateOfBirth: selectedDate.toISOString(),
        };

        try {
            const response = await fetch('https://api.kamrantailor.com/users/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData),
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                Alert.alert(data.error || "Error contacting server");
                return;
            }

            if (data.user?.id && data.user?.firstName && data.refreshToken && data.accessToken) {
                await AsyncStorage.setItem('userName', data.user.firstName);
                await AsyncStorage.setItem('refreshToken', data.refreshToken);
                await AsyncStorage.setItem('accessToken', data.accessToken);
                await AsyncStorage.setItem('userId', data.user.id.toString());

                router.push('/status');
            } else {
                Alert.alert("Error contacting server", "Please try again later");
            }
        } catch (err) {
            console.log(err);
            Alert.alert("Error contacting server", "Please try again later");
        }
    };

    return (
        <ThemedView>
            <Heading>Create Account</Heading>

            <TheamedText style={styles.label}>📧 Email: </TheamedText>
            <TheamedInput
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
            />

            <TheamedText style={styles.label}>👤 First Name: </TheamedText>
            <TheamedInput
                placeholder="First Name"
                value={firstName}
                onChangeText={setFirstName}
            />

            <TheamedText style={styles.label}>👤 Last Name: </TheamedText>
            <TheamedInput
                placeholder="Last Name"
                value={lastName}
                onChangeText={setLastName}
            />

            <TheamedText style={styles.label}>📅 Date of Birth: </TheamedText>
            <TouchableOpacity onPress={() => setShowDatePicker(!showDatePicker)}>
                <ThemedUiBox style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }}>
                    <TheamedText>{selectedDate.toLocaleDateString()}</TheamedText>
                    <Ionicons
                        name={showDatePicker ? 'checkmark-circle' : 'calendar'}
                        size={24}
                        color={showDatePicker ? '#00FF00' : '#000'}
                    />
                </ThemedUiBox>
            </TouchableOpacity>

            {showDatePicker && (
                <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, date) => {
                        if (event.type === 'set' && date) setSelectedDate(date);
                        if (Platform.OS !== 'ios') setShowDatePicker(false);
                    }}
                />
            )}

            <TheamedText style={styles.label}>🔒 Password: </TheamedText>
            <TheamedInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />

            <TheamedText style={styles.label}>🔒 Confirm Password: </TheamedText>
            <TheamedInput placeholder="Confirm Password" secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} />

            <TouchableOpacity activeOpacity={0.7} onPress={handleRegister}>
                <ThemedUiBox style={{ marginTop: 10 }}>
                    <TheamedText style={{ textAlign: 'center', fontSize: 16 }}>Register</TheamedText>
                </ThemedUiBox>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/auth/login')}>
                <Text style={{ color: "#6849a7", fontSize: 16, marginTop: 10, textAlign: 'center', marginBottom: 300 }}>
                    Already have an account? Login
                </Text>
            </TouchableOpacity>
        </ThemedView>
    );
};

export default Register;

const styles = StyleSheet.create({
    label: { marginTop: 10, marginLeft: 5, fontWeight: '600', fontSize: 16 }
});
