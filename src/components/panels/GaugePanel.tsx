import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';

interface Props {
  panel: any;
  value: any;
}

export default function GaugePanel({ panel, value }: Props) {
  const min = panel.payloadMin ?? 0;
  const max = panel.payloadMax ?? 100;
  const numVal = parseFloat(value) || 0;
  const pct = Math.min(Math.max((numVal - min) / (max - min), 0), 1);

  const r = 45;
  const cx = 65;
  const cy = 65;
  const circumference = 2 * Math.PI * r;
  const arcLength = (220 / 360) * circumference;
  const fillLength = pct * arcLength;

  const getColor = () => {
    if (pct < 0.33) return '#22c55e';
    if (pct < 0.66) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title} numberOfLines={1}>{panel.panelName}</Text>
      <Svg width={130} height={100} viewBox="0 0 130 100">
        <Circle
          cx={cx} cy={cy} r={r}
          stroke="#1e293b" strokeWidth={10}
          fill="none"
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-110 ${cx} ${cy})`}
        />
        <Circle
          cx={cx} cy={cy} r={r}
          stroke={getColor()} strokeWidth={10}
          fill="none"
          strokeDasharray={`${fillLength} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-110 ${cx} ${cy})`}
        />
        <SvgText
          x={cx} y={cy + 6}
          textAnchor="middle"
          fill="#f0f9ff"
          fontSize={16}
          fontWeight="bold"
        >
          {value ?? '--'}
        </SvgText>
      </Svg>
      {panel.unit ? <Text style={styles.unit}>{panel.unit}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    margin: 4,
    flex: 1,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  title: { color: '#94a3b8', fontSize: 11, marginBottom: 4, textAlign: 'center' },
  unit: { color: '#22d3ee', fontSize: 11, marginTop: 2 },
});