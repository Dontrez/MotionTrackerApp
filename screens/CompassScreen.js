import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { Magnetometer } from 'expo-sensors';

import CompassDial from '../components/CompassDial';
import { getHeading, headingToDirection, smoothHeading } from '../utils/compassUtils';

const UPDATE_INTERVAL_MS = 100; // tuned after testing on a physical device

export default function CompassScreen() {
  const [isTracking, setIsTracking] = useState(false);
  const [sensorAvailable, setSensorAvailable] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [heading, setHeading] = useState(0);

  const subscriptionRef = useRef(null);
  const headingRef = useRef(0); // avoids stale closures inside the listener

  useEffect(() => {
    let isMounted = true;

    Magnetometer.isAvailableAsync()
      .then((available) => {
        if (isMounted) setSensorAvailable(available);
      })
      .catch(() => {
        if (isMounted) {
          setSensorAvailable(false);
          setErrorMessage('Could not determine magnetometer availability.');
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (subscriptionRef.current) subscriptionRef.current.remove();
    };
  }, []);

  const handleSample = useCallback((sample) => {
    const rawHeading = getHeading(sample);
    const smoothed = smoothHeading(headingRef.current, rawHeading);
    headingRef.current = smoothed;
    setHeading(smoothed);
  }, []);

  const startTracking = useCallback(() => {
    if (!sensorAvailable) {
      Alert.alert(
        'Sensor Unavailable',
        'The magnetometer is not available on this device/emulator. Try running on a physical device.'
      );
      return;
    }

    try {
      setErrorMessage(null);
      Magnetometer.setUpdateInterval(UPDATE_INTERVAL_MS);
      subscriptionRef.current = Magnetometer.addListener(handleSample);
      setIsTracking(true);
    } catch (err) {
      setErrorMessage('Failed to start the magnetometer. Please try again.');
      setIsTracking(false);
    }
  }, [sensorAvailable, handleSample]);

  const stopTracking = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
    setIsTracking(false);
  }, []);

  const direction = headingToDirection(heading);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Compass</Text>
        <Text style={styles.subtitle}>Magnetometer-based heading</Text>
      </View>

      {!sensorAvailable && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>⚠️ Magnetometer not available on this device.</Text>
        </View>
      )}

      {errorMessage && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>⚠️ {errorMessage}</Text>
        </View>
      )}

      <CompassDial heading={heading} direction={direction} />

      <TouchableOpacity
        style={[styles.button, isTracking ? styles.stopButton : styles.startButton]}
        onPress={isTracking ? stopTracking : startTracking}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>{isTracking ? 'Stop' : 'Start'} Compass</Text>
      </TouchableOpacity>

      <Text style={styles.hint}>
        Hold the phone flat and level for the most accurate heading. Keep it
        away from magnets, speakers, and other metal objects.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1B2E', paddingHorizontal: 20, paddingTop: 10 },
  header: { marginBottom: 8, marginTop: 10 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#8A84B8', fontSize: 14, marginTop: 4 },
  warningBanner: { backgroundColor: '#4A2E2E', borderRadius: 10, padding: 12, marginTop: 12 },
  warningText: { color: '#FFD1D1', fontSize: 13 },
  button: { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 12, backgroundColor: '#7C6FE8' },
  startButton: { backgroundColor: '#7C6FE8' },
  stopButton: { backgroundColor: '#E86F6F' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  hint: { color: '#6E6894', fontSize: 12, textAlign: 'center', marginTop: 20, lineHeight: 18 },
});
