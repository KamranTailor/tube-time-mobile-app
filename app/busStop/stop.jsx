import React, { useEffect, useState } from 'react'
import { Alert, StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native'
import ThemedView from '../../components/TheamedView'
import TheamedText from '../../components/TheamedText'
import { useLocalSearchParams, useRouter } from 'expo-router'
import ThemedActivityIndicator from '../../components/TheamedActivatyIndicator'
import Heading from '../../components/Heading'
import ThemedUiBox from '../../components/ThemedUiBox'
import { ListView, ListItem } from '../../components/ListView'
import { Ionicons } from '@expo/vector-icons'

const stop = () => {
    const params = useLocalSearchParams()
    const router = useRouter()
    const id = params.id
    const [loading, setLoading] = useState(true)
    const [data, setData] = useState(null)
    const [refreshTime, setRefreshTime] = useState(Date.now())

    const formatTime = (timestamp) => {
        const date = new Date(timestamp)
        const hours = date.getHours().toString().padStart(2, '0')
        const minutes = date.getMinutes().toString().padStart(2, '0')
        const seconds = date.getSeconds().toString().padStart(2, '0')
        return `${hours}:${minutes}:${seconds}`
    }

    const fetchData = async () => {
        setLoading(true)
        try {
            const response = await fetch(`https://api.kamrantailor.com/tubetime/busStop/${id}`)
            if (!response.ok) throw new Error('Error fetching stop data')
            const result = await response.json()
            console.log(id)
            setData(result || null)
            setRefreshTime(Date.now())
        } catch (error) {
            Alert.alert("Error fetching data", error.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [id])

    if (loading && !data) return (
        <ThemedView safe={false}>
            <ThemedActivityIndicator />
        </ThemedView>
    )

    if (!data) return (
        <ThemedView safe={false}>
            <TheamedText>No stop info available</TheamedText>
        </ThemedView>
    )

    return (
        <ThemedView safe={false}>
            <Heading style={{ marginBottom: 10 }}>
                {data.stopInfo?.commonName || "Unknown Station"}
            </Heading>

            {/* 🔹 Refresh Box */}
            <TouchableOpacity
                onPress={fetchData}
                style={{
                    backgroundColor: "#D01A1E",
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    alignSelf: 'flex-start',
                    marginBottom: 10,
                }}
            >
                <Ionicons name="timer" size={25} color="#ffffff" style={{ marginRight: 5 }} />
                {loading
                    ? (<ActivityIndicator size={25} color="#ffffff" />)
                    : (<Text style={{ color: "#ffffff" }}>Refreshed: {formatTime(refreshTime)}</Text>)
                }
            </TouchableOpacity>

            {/* Bus Lines */}
            <ThemedUiBox style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {Array.isArray(data.stopInfo?.lines) && data.stopInfo.lines.length > 0 ? (
                    data.stopInfo.lines.map((line) => {
                        const bgColor = "#D01A1E"
                        const fgColor = "#FFFFFF"
                        return (
                            <View
                                key={line.id}
                                style={{
                                    backgroundColor: bgColor,
                                    padding: 5,
                                    borderRadius: 5,
                                    width: 45,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: 2.5,
                                }}
                            >
                                <Text style={{ color: fgColor, fontWeight: 'bold' }}>
                                    {line.name}
                                </Text>
                            </View>
                        )
                    })
                ) : (
                    <TheamedText>No bus services</TheamedText>
                )}
            </ThemedUiBox>

            {/* TFL Arrivals */}
            {Array.isArray(data.tflData) && data.tflData.map((line, index) => (
                <ListView key={index} title={line.name || `01`} style={{ marginTop: 20 }}>
                    {line.bus?.slice(0, 2).map((bus, idx) => (
                        <ListItem key={idx}>
                            <TheamedText style={{ fontSize: 20, fontWeight: '600' }}>
                                {typeof bus.timeToStation === "number"
                                    ? bus.timeToStation < 60
                                        ? "DUE"
                                        : `${Math.floor(bus.timeToStation / 60)} min`
                                    : "Unknown"}
                            </TheamedText>
                            <TheamedText style={{ fontSize: 16, marginTop: 1 }}>
                                🎯 To: {bus.destinationName || "Unknown"}
                            </TheamedText>
                        </ListItem>
                    ))}
                </ListView>
            ))}
        </ThemedView>
    )
}

export default stop

const styles = StyleSheet.create({})
