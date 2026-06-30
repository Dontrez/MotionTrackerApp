import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * SensorReadout
 *
 * Displays the raw X/Y/Z accelerometer values and the derived
 * magnitude in a clean, readable card.
 *
 * @param {{x: number, y: number, z: number}} data - accelerometer sample
 * @param {number} magnitude - derived magnitude of the vector
 */
export default function SensorReadout({ data, magnitude }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Live Accelerometer Data</Text>

      <View style={styles.row}>
        <AxisValue label="X" value={data.x} />
        <AxisValue label="Y" value={data.y} />
        <AxisValue label="Z" value={data.z} />
      </View>

      <View style={styles.magnitudeRow}>
        <Text style={styles.magnitudeLabel}>Magnitude</Text>
        <Text style={styles.magnitudeValue}>{magnitude.toFixed(3)} g</Text>
      </View>
    </View>
  );
}

function AxisValue({ label, value }) {
  return (
    <View style={styles.axis}>
      <Text style={styles.axisLabel}>{label}</Text>
      <Text style={styles.axisValue}>{value.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#2A2640', borderRadius: 16, padding: 20, width: '100%' },
  title: { color: '#B8B3D9', fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  axis: { alignItems: 'center', flex: 1 },
  axisLabel: { color: '#8A84B8', fontSize: 14, fontWeight: '700', marginBottom: 4 },
  axisValue: { color: '#FFFFFF', fontSize: 22, fontWeight: '600', fontVariant: ['tabular-nums'] },
  magnitudeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#3D3860', paddingTop: 14 },
  magnitudeLabel: { color: '#B8B3D9', fontSize: 14 },
  magnitudeValue: { color: '#7C6FE8', fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
