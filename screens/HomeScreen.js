import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { Accelerometer } from 'expo-sensors';

import SensorReadout from '../components/SensorReadout';
import StepCounter from '../components/StepCounter';
import ShakeAlert from '../components/ShakeAlert';
import { StepDetector, ShakeDetector, getMagnitude } from '../utils/motionUtils';
import { saveTodaySteps } from '../utils/stepHistory';

const UPDATE_INTERVAL_MS = 100;

export default function HomeScreen() {
  const [isTracking, setIsTracking] = useState(false);
  const [sensorAvailable, setSensorAvailable] = useState(true);
  const [data, setData] = useState({ x: 0, y: 0, z: 0 });
  const [steps, setSteps] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);
  const [justShaken, setJustShaken] = useState(false);
  const stepDetectorRef = useRef(new StepDetector());
  const shakeDetectorRef = useRef(null);
  const subscriptionRef = useRef(null);
  const shakeFlashTimeoutRef = useRef(null);

  if (!shakeDetectorRef.current) {
    shakeDetectorRef.current = new ShakeDetector(2.5, 1000, () => {
      setShakeCount((prev) => prev + 1);
      setJustShaken(true);
      if (shakeFlashTimeoutRef.current) clearTimeout(shakeFlashTimeoutRef.current);
      shakeFlashTimeoutRef.current = setTimeout(() => setJustShaken(false), 800);
    });
  }

  useEffect(() => {
    Accelerometer.isAvailableAsync().then(setSensorAvailable).catch(() => setSensorAvailable(false));
  }, []);

  useEffect(() => {
    return () => {
      if (subscriptionRef.current) subscriptionRef.current.remove();
    };
  }, []);

  const startTracking = useCallback(() => {
    if (!sensorAvailable) {
      Alert.alert('Sensor Unavailable', 'The accelerometer is not available on this device.');
      return;
    }
    Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
    subscriptionRef.current = Accelerometer.addListener((sample) => {
      setData(sample);
      setSteps(stepDetectorRef.current.addSample(sample));
      shakeDetectorRef.current.addSample(sample);
    });
    setIsTracking(true);
  }, [sensorAvailable]);

  const stopTracking = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
    setIsTracking(false);
  }, []);

  // Persist today's step count whenever it changes, debounced so we're
  // not hitting AsyncStorage on every single sample.
  const saveTimeoutRef = useRef(null);
  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveTodaySteps(steps);
    }, 500);
    return () => clearTimeout(saveTimeoutRef.current);
  }, [steps]);

  const magnitude = getMagnitude(data);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.appTitle}>Motion Tracker</Text>
      <SensorReadout data={data} magnitude={magnitude} />
      <View style={{ flexDirection: 'row' }}>
        <StepCounter steps={steps} />
        <ShakeAlert shakeCount={shakeCount} justShaken={justShaken} />
      </View>
      <TouchableOpacity style={styles.button} onPress={isTracking ? stopTracking : startTracking}>
        <Text style={styles.buttonText}>{isTracking ? 'Stop' : 'Start'} Tracking</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1B2E', paddingHorizontal: 20, paddingTop: 20 },
  appTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', marginBottom: 20 },
  button: { backgroundColor: '#7C6FE8', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
