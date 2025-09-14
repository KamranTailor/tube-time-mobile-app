import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native'
import React, { useState, useEffect } from 'react'
import ThemedView from '../../components/TheamedView'
import TheamedText from '../../components/TheamedText'
import TheamedInput from '../../components/TheamedInput'
import Heading from '../../components/Heading'
import { stationsTemplate } from '../../constants/stationsTemplate'
import StationCard from '../../components/StationCard'
import { useRouter } from 'expo-router';

const Search = () => {
    const [text, setText] = useState('')
    const [stations, setStations] = useState(stationsTemplate)
    const [loading, setLoading] = useState(false)
    const router = useRouter();

    useEffect(() => {
        // If search text is empty, reset to template
        if (!text) {
            setStations(stationsTemplate)
            return
        }

        const fetchStations = async () => {
            setLoading(true)
            try {
                const response = await fetch(
                    `https://api.kamrantailor.com/tubeTime/search?name=${encodeURIComponent(text)}`
                )
                const data = await response.json()
                setStations(data)
            } catch (error) {
                console.error('Error fetching stations:', error)
                setStations([]) // Clear stations on error or you could keep old
            } finally {
                setLoading(false)
            }
        }

        // Debounce the API call by 300ms to avoid flooding on every keystroke
        const timeoutId = setTimeout(fetchStations, 300)

        return () => clearTimeout(timeoutId) // Clear previous timeout on new effect call
    }, [text])

    return (
        <ThemedView>
            <Heading>🔎 Search Stations</Heading>
            <TheamedInput
                value={text}
                onChangeText={setText}
                placeholder="Search for a station"
                style={{ marginTop: 20 }}
            />
            {loading && <TheamedText>Loading...</TheamedText>}

            {stations.map((station, index) => (
                <TouchableOpacity
                    onPress={() => router.push({
                        pathname: '/stations/railStation',
                        params: { id: station.id } // ✅ Key-value object
                    })}
                    key={index}
                >
                    <StationCard
                        name={station.name}
                        lines={station.lines.map(id => ({ id }))}
                    />
                </TouchableOpacity>
            ))}
        </ThemedView>
    )
}

export default Search

const styles = StyleSheet.create({
    input: {
        height: 40,
        margin: 12,
        borderWidth: 1,
        padding: 10
    }
})
