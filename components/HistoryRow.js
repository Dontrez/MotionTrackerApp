import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * HistoryRow
 *
 * Renders a single date + step count row in the History list, with a
 * simple relative-width bar to visualize the count against the day's max.
 *
 * @param {string} date - YYYY-MM-DD
 * @param {number} steps
 * @param {number} maxSteps - highest step count in the visible list, used to scale the bar
 */
export default function HistoryRow({ date, steps, maxSteps }) {
  const barWidth = maxSteps > 0 ? `${Math.max((steps / maxSteps) * 100, 4)}%` : '4%';

  return (
    <View style={styles.row}>
      <View style={styles.textRow}>
        <Text style={styles.date}>{formatDate(date)}</Text>
        <Text style={styles.steps}>{steps.toLocaleString()} steps</Text>
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: barWidth }]} />
      </View>
    </View>
  );
}

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  const isToday =
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate();

  if (isToday) return 'Today';
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  row: { marginBottom: 14 },
  textRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  date: { color: '#B8B3D9', fontSize: 14, fontWeight: '600' },
  steps: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: '#2A2640', overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: '#7C6FE8', borderRadius: 4 },
});
