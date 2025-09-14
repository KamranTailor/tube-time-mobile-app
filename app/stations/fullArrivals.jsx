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

const FullArrivals = () => {
    const params = useLocalSearchParams();
    const id = params.id;
    const line = params.line;

    const [loading, setLoading] = useState(true);
    const [initalLoading, setInitalLoading] = useState(true)
    const [data, setData] = useState(null);
    const [lineInfo, setLineInfo] = useState([]);
    const [selectedService, setSelectedService] = useState("All");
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
            setData(data.station);
            setRefreshTime(Date.now());
            if (line !== "national-rail") { setLineInfo(lineIdToInfo(line)) }
        } catch (err) {
            Alert.alert("Error Fetching Data", err.message);
        } finally {
            setInitalLoading(false)
            setLoading(false);
        }
    }

    // Initial fetch & set interval
    useEffect(() => {
        getData();
        const interval = setInterval(getData, 60000); // refresh every 60 seconds
        return () => clearInterval(interval); // cleanup
    }, [id]);

    // 🔹 Dropdown filter
    const services = useMemo(() => {
        if (!data?.nationalRailData?.services) return [{ label: "All", value: "All" }];
        const allServices = data.nationalRailData.services.map(train => train.atocName);
        return [
            { label: "All", value: "All" },
            ...Array.from(new Set(allServices)).map(svc => ({ label: svc, value: svc }))
        ];
    }, [data]);

    const filteredTrains = useMemo(() => {
        if (!data?.nationalRailData?.services) return [];
        if (selectedService === "All") return data.nationalRailData.services;
        return data.nationalRailData.services.filter(train => train.atocName === selectedService);
    }, [data, selectedService]);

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
                {data.name} {line == "national-rail" ? "Rail Departures" : `${lineInfo.name} Departures`}
            </TheamedText>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10 }}>
                <View style={{ alignSelf: 'flex-start' }}>
                    <TheamedDropdown
                        options={services}
                        selectedValue={selectedService}
                        onSelect={(val) => setSelectedService(val)}
                        style={{}}
                        buttonStyle={{ fontSize: 16 }}
                        iconSize={25}
                        iconName={"filter-circle"}
                        iconColor={"#ffffff"}
                        textStyle={{ marginBottom: 1, marginLeft: 0 }}
                        pressableStyle={{
                            backgroundColor: "#6849a7",
                            paddingHorizontal: 10,
                            paddingVertical: 5,
                            borderRadius: 10,
                        }}
                    />
                </View>

                <TouchableOpacity
                    onPress={getData} // 🔹 manual refresh
                    style={{
                        backgroundColor: "#6849a7",
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 10,
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginLeft: 10,
                        alignSelf: 'flex-start',
                    }}
                >
                    <Ionicons name="timer" size={25} color="#ffffff" style={{ marginRight: 5 }} />
                    {loading 
                        ? (<ActivityIndicator size={25} color="#ffffff" />)
                        : (<Text style={{ color: "#ffffff" }}>Refreshed: {formatTime(refreshTime)}</Text>)
                    }
                </TouchableOpacity>
            </View>

            <ListView style={{ marginTop: 0 }}>
                {filteredTrains.map((train, index) => (
                    <ListItem key={index}>
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 5,
                            width: '100%'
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
                ))}
            </ListView>
        </ThemedView>
    )
}


export default FullArrivals

const styles = StyleSheet.create({})
