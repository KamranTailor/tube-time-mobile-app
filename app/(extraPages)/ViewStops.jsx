import { StyleSheet } from 'react-native';
import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import ThemedView from '../../components/TheamedView';
import TheamedText from '../../components/TheamedText';

const ViewStops = () => {
  const params = useLocalSearchParams();

  // Parse route if it exists
  const route = params.route ? JSON.parse(params.route) : [];

  return (
    <ThemedView safe={false}>
      {route.map((stop, index) => (
        <TheamedText key={index}>{stop.name || 'Unnamed Stop'}</TheamedText>
      ))}
    </ThemedView>
  );
};

export default ViewStops;

const styles = StyleSheet.create({});
