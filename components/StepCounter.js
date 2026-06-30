import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * StepCounter
 * Shows the running step count in a large, glanceable display.
 * @param {number} steps - current step count
 */
export default function StepCounter({ steps }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Steps</Text>
      <Text style={styles.count}>{steps}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#2A2640', borderRadius: 16, padding: 20, alignItems: 'center', flex: 1, marginRight: 12 },
  label: { color: '#8A84B8', fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  count: { color: '#FFFFFF', fontSize: 40, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
