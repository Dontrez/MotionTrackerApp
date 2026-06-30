import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * ShakeAlert
 * Shows the total number of shake gestures detected, and briefly
 * highlights when a shake just occurred.
 * @param {number} shakeCount - total shakes detected
 * @param {boolean} justShaken - true for a brief moment right after a shake
 */
export default function ShakeAlert({ shakeCount, justShaken }) {
  return (
    <View style={[styles.card, justShaken && styles.cardActive]}>
      <Text style={styles.label}>Shakes</Text>
      <Text style={styles.count}>{shakeCount}</Text>
      {justShaken && <Text style={styles.flash}>Shake detected!</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#2A2640', borderRadius: 16, padding: 20, alignItems: 'center', flex: 1, marginLeft: 12 },
  cardActive: { backgroundColor: '#4A3F7A' },
  label: { color: '#8A84B8', fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  count: { color: '#FFFFFF', fontSize: 40, fontWeight: '700', fontVariant: ['tabular-nums'] },
  flash: { color: '#C9BFFF', fontSize: 11, fontWeight: '600', marginTop: 6 },
});
