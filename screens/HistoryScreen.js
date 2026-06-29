import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import HistoryRow from '../components/HistoryRow';
import { getSortedHistory, clearHistory } from '../utils/stepHistory';

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const sorted = await getSortedHistory();
    setHistory(sorted);
    setLoading(false);
  }, []);

  // Reload every time this screen comes into focus, so it reflects the
  // latest steps recorded on the Home screen without a manual refresh.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const handleClear = () => {
    Alert.alert('Clear History', 'Delete all saved step history? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await clearHistory();
          refresh();
        },
      },
    ]);
  };

  const maxSteps = history.reduce((max, entry) => Math.max(max, entry.steps), 0);
  const totalSteps = history.reduce((sum, entry) => sum + entry.steps, 0);
  const average = history.length > 0 ? Math.round(totalSteps / history.length) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Step History</Text>
        <Text style={styles.subtitle}>
          {history.length} day{history.length === 1 ? '' : 's'} tracked • avg {average.toLocaleString()} steps
        </Text>
      </View>

      {!loading && history.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No history yet. Start tracking on the Home tab and your daily steps will show up here.
          </Text>
        </View>
      )}

      <FlatList
        data={history}
        keyExtractor={(item) => item.date}
        renderItem={({ item }) => (
          <HistoryRow date={item.date} steps={item.steps} maxSteps={maxSteps} />
        )}
        contentContainerStyle={styles.listContent}
      />

      {history.length > 0 && (
        <TouchableOpacity style={styles.clearButton} onPress={handleClear} activeOpacity={0.8}>
          <Text style={styles.clearButtonText}>Clear History</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1B2E', paddingHorizontal: 20, paddingTop: 10 },
  header: { marginBottom: 16, marginTop: 10 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#8A84B8', fontSize: 14, marginTop: 4 },
  listContent: { paddingBottom: 20 },
  emptyState: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { color: '#6E6894', fontSize: 14, textAlign: 'center', lineHeight: 20, paddingHorizontal: 10 },
  clearButton: { paddingVertical: 14, alignItems: 'center', borderRadius: 14, borderWidth: 1, borderColor: '#3D3860', marginBottom: 10 },
  clearButtonText: { color: '#E86F6F', fontSize: 14, fontWeight: '600' },
});
