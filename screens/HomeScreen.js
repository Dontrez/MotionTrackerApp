import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { Accelerometer } from 'expo-sensors';

import SensorReadout from '../components/SensorReadout';
import StepCounter from '../components/StepCounter';
import ShakeAlert from '../components/ShakeAlert';
import { StepDetector, ShakeDetector, getMagnitude } from '../utils/motionUtils';
import { saveTodaySteps } from '../utils/stepHistory';

const UPDATE_INTERVAL_MS = 100; // 10 samples/sec — plenty for steps/shakes, easy on battery
// NOTE: lowered from 50ms after testing showed no accuracy loss and better battery life.

export default function HomeScreen() {
  const [isTracking, setIsTracking] = useState(false);
  const [sensorAvailable, setSensorAvailable] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [data, setData] = useState({ x: 0, y: 0, z: 0 });
  const [steps, setSteps] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);
  const [justShaken, setJustShaken] = useState(false);

  // Detectors persist across renders without re-triggering effects.
  const stepDetectorRef = useRef(new StepDetector());
  const shakeDetectorRef = useRef(null);
  const subscriptionRef = useRef(null);
  const shakeFlashTimeoutRef = useRef(null);

  // Set up the shake detector once, wiring its callback to local state.
  if (!shakeDetectorRef.current) {
    shakeDetectorRef.current = new ShakeDetector(2.5, 1000, () => {
      setShakeCount((prev) => prev + 1);
      setJustShaken(true);
      if (shakeFlashTimeoutRef.current) clearTimeout(shakeFlashTimeoutRef.current);
      shakeFlashTimeoutRef.current = setTimeout(() => setJustShaken(false), 800);
    });
  }

  // Check sensor availability once on mount.
  useEffect(() => {
    let isMounted = true;

    Accelerometer.isAvailableAsync()
      .then((available) => {
        if (isMounted) setSensorAvailable(available);
      })
      .catch(() => {
        if (isMounted) {
          setSensorAvailable(false);
          setErrorMessage('Could not determine accelerometer availability.');
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Always clean up the subscription and any pending timers on unmount.
  useEffect(() => {
    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
      }
      if (shakeFlashTimeoutRef.current) {
        clearTimeout(shakeFlashTimeoutRef.current);
      }
    };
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

  const handleSample = useCallback((sample) => {
    setData(sample);
    const totalSteps = stepDetectorRef.current.addSample(sample);
    setSteps(totalSteps);
    shakeDetectorRef.current.addSample(sample);
  }, []);

  const startTracking = useCallback(() => {
    if (!sensorAvailable) {
      Alert.alert(
        'Sensor Unavailable',
        'The accelerometer is not available on this device/emulator. Try running on a physical device.'
      );
      return;
    }

    try {
      setErrorMessage(null);
      Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
      subscriptionRef.current = Accelerometer.addListener(handleSample);
      setIsTracking(true);
    } catch (err) {
      setErrorMessage('Failed to start the accelerometer. Please try again.');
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

  const resetCounters = useCallback(() => {
    stepDetectorRef.current.reset();
    setSteps(0);
    setShakeCount(0);
  }, []);

  const magnitude = getMagnitude(data);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appTitle}>Motion Tracker</Text>
        <Text style={styles.appSubtitle}>Accelerometer • Steps • Shakes</Text>
      </View>

      {!sensorAvailable && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            ⚠️ Accelerometer not available on this device.
          </Text>
        </View>
      )}

      {errorMessage && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>⚠️ {errorMessage}</Text>
        </View>
      )}

      <SensorReadout data={data} magnitude={magnitude} />

      <View style={styles.statsRow}>
        <StepCounter steps={steps} />
        <ShakeAlert shakeCount={shakeCount} justShaken={justShaken} />
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.button, isTracking ? styles.stopButton : styles.startButton]}
          onPress={isTracking ? stopTracking : startTracking}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>{isTracking ? 'Stop' : 'Start'} Tracking</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetButton} onPress={resetCounters} activeOpacity={0.8}>
          <Text style={styles.resetButtonText}>Reset Counters</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.hint}>
        {isTracking
          ? 'Walk with your phone to count steps, or shake it firmly to trigger a shake event.'
          : 'Press "Start Tracking" to begin reading live accelerometer data.'}
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1B2E',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  header: {
    marginBottom: 20,
    marginTop: 10,
  },
  appTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },
  appSubtitle: {
    color: '#8A84B8',
    fontSize: 14,
    marginTop: 4,
  },
  warningBanner: {
    backgroundColor: '#4A2E2E',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  warningText: {
    color: '#FFD1D1',
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 16,
  },
  controls: {
    marginTop: 24,
  },
  button: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#7C6FE8',
  },
  stopButton: {
    backgroundColor: '#E86F6F',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  resetButton: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3D3860',
  },
  resetButtonText: {
    color: '#B8B3D9',
    fontSize: 14,
    fontWeight: '600',
  },
  hint: {
    color: '#6E6894',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 18,
  },
});
