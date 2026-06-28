import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

/**
 * CompassDial
 * Renders a rotating compass dial plus a readout of heading + direction.
 */
export default function CompassDial({ heading, direction }) {
  const rotation = `${360 - heading}deg`;

  return (
    <View style={styles.container}>
      <View style={styles.dialWrapper}>
        <Animated.View style={[styles.dial, { transform: [{ rotate: rotation }] }]}>
          <Text style={[styles.dialLabel, styles.north]}>N</Text>
          <Text style={[styles.dialLabel, styles.east]}>E</Text>
          <Text style={[styles.dialLabel, styles.south]}>S</Text>
          <Text style={[styles.dialLabel, styles.west]}>W</Text>
        </Animated.View>
        <View style={styles.needle} />
      </View>

      <Text style={styles.heading}>{Math.round(heading)}°</Text>
      <Text style={styles.direction}>{direction}</Text>
    </View>
  );
}

const DIAL_SIZE = 220;

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 20 },
  dialWrapper: { width: DIAL_SIZE, height: DIAL_SIZE, alignItems: 'center', justifyContent: 'center' },
  dial: { width: DIAL_SIZE, height: DIAL_SIZE, borderRadius: DIAL_SIZE / 2, borderWidth: 2, borderColor: '#3D3860', backgroundColor: '#2A2640' },
  dialLabel: { position: 'absolute', color: '#B8B3D9', fontWeight: '700', fontSize: 16 },
  north: { top: 10, left: DIAL_SIZE / 2 - 8, color: '#E86F6F' },
  east: { right: 12, top: DIAL_SIZE / 2 - 10 },
  south: { bottom: 10, left: DIAL_SIZE / 2 - 8 },
  west: { left: 12, top: DIAL_SIZE / 2 - 10 },
  needle: { position: 'absolute', width: 4, height: DIAL_SIZE / 2 - 20, backgroundColor: '#7C6FE8', top: 20, borderRadius: 2 },
  heading: { color: '#FFFFFF', fontSize: 32, fontWeight: '800', marginTop: 16 },
  direction: { color: '#8A84B8', fontSize: 16, fontWeight: '600', marginTop: 2 },
});
