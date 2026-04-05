import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  panel: any;
  value: any;
}

export default function LEDPanel({ panel, value }: Props) {
  const isOn =
    String(value) === String(panel.payloadOn) ||
    value === true ||
    value === 1;

  return (
    <View style={styles.card}>
      <View style={[styles.led, { backgroundColor: isOn ? '#22c55e' : '#334155' }]}>
        <View style={[styles.ledInner, { backgroundColor: isOn ? '#86efac' : '#475569' }]} />
      </View>
      <Text style={styles.name} numberOfLines={1}>{panel.panelName}</Text>
      <Text style={[styles.status, { color: isOn ? '#22c55e' : '#64748b' }]}>
        {isOn ? 'ON' : 'OFF'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    margin: 4,
    flex: 1,
    borderWidth: 1,
    borderColor: '#1e293b',
    gap: 6,
  },
  led: {
    width: 32, height: 32, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center',
  },
  ledInner: { width: 14, height: 14, borderRadius: 7 },
  name: { color: '#94a3b8', fontSize: 11, textAlign: 'center' },
  status: { fontSize: 13, fontWeight: '700' },
});