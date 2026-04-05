import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  panel: any;
  value: any;
}

export default function LogPanel({ panel, value }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{panel.panelName}</Text>
      <Text style={styles.value} numberOfLines={2}>
        {value !== null && value !== undefined ? String(value) : '--'}
      </Text>
      {panel.unit ? <Text style={styles.unit}>{panel.unit}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    margin: 4,
    flex: 1,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  label: { color: '#64748b', fontSize: 11, marginBottom: 6 },
  value: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  unit: { color: '#22d3ee', fontSize: 11, marginTop: 4 },
});