import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  panel: any;
}

export default function LayoutPanel({ panel }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.line} />
      <Text style={styles.title}>{panel.panelName}</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
    marginHorizontal: 4,
    paddingHorizontal: 8,
  },
  line: { flex: 1, height: 1, backgroundColor: '#1e293b' },
  title: {
    color: '#22d3ee',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginHorizontal: 12,
    textTransform: 'uppercase',
  },
});