import { StyleSheet, View, Alert, Text, TouchableOpacity, ActivityIndicator } from 'react-native'
import ThemedView from '../../components/TheamedView'
import TheamedText from '../../components/TheamedText'
import ThemedActivityIndicator from '../../components/TheamedActivatyIndicator'
import { useLocalSearchParams } from 'expo-router';
import { useState, useEffect, useMemo } from 'react'
import lineIdToInfo from '../../functions/lineIdToInfo';
import { ListItem, ListView } from '../../components/ListView'
import TheamedDropdown from '../../components/TheamedDropdown'
import { Ionicons } from '@expo/vector-icons';

const tubeArrivals = () => {
    const params = useLocalSearchParams();
    const id = params.id;
    const line = params.line;

    const [loading, setLoading] = useState(true);
    const [initalLoading, setInitalLoading] = useState(true)
    const [data, setData] = useState(null);
    const [lineInfo, setLineInfo] = useState([]);
    const [trains, setTrains] = useState();
    const [refreshTime, setRefreshTime] = useState(Date.now())

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    };


    // Fetch data function
    const getData = async () => {
        setLoading(true);
        try {
            const response = await fetch(`https://api.kamrantailor.com/tubetime/station/${id}`);
            if (!response.ok) {
                Alert.alert("Error Fetching Data.");
                return;
            }
            const data = await response.json();
            console.log(data)
            // Find the specific line in tflData
            const lineData = data.station.tflData.find(l => l.lineId === line); // make sure lineId is defined in your scope
            if (lineData) {
                setTrains(lineData.trains);
                setLineInfo(lineIdToInfo(lineData.lineId));
            } else {
                setTrains([]); // No trains found for this line
                setLineInfo(null);
            }

            setData(data.station);
            setRefreshTime(Date.now());
        } catch (err) {
            Alert.alert("Error Fetching Data", err.message);
        } finally {
            setInitalLoading(false);
            setLoading(false);
        }
    };


    // Initial fetch & set interval
    useEffect(() => {
        getData();
        const interval = setInterval(getData, 60000); // refresh every 60 seconds
        return () => clearInterval(interval); // cleanup
    }, [id]);

    if (initalLoading) {
        return (
            <ThemedView safe={false}>
                <ThemedActivityIndicator />
            </ThemedView>
        )
    }

    return (
        <ThemedView safe={false}>
            <TheamedText style={{ fontSize: 25, fontWeight: 600, textAlign: 'center' }}>
                {data.name} {lineInfo.name} Departures
            </TheamedText>

                        <TheamedText>We are curently experencing issues with our third party data streams, therefore some data may not be displayed.</TheamedText>

            <TouchableOpacity
                onPress={getData} // 🔹 manual refresh
                style={{
                    backgroundColor: "#6849a7",
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    alignSelf: 'flex-start',
                    marginBottom: 10,
                    marginTop: 20
                }}
            >
                <Ionicons name="timer" size={25} color="#ffffff" style={{ marginRight: 5 }} />
                {loading
                    ? (<ActivityIndicator size={25} color="#ffffff" />)
                    : (<Text style={{ color: "#ffffff" }}>Refreshed: {formatTime(refreshTime)}</Text>)
                }
            </TouchableOpacity>

            <ListView style={{ marginTop: 0 }}>
                {trains.map((train, index) => {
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
                })}
            </ListView>
        </ThemedView>
    )
}


export default tubeArrivals

const styles = StyleSheet.create({})
