import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { publish } from '../../services/mqttService';

interface Props {
  panel: any;
}

export default function ButtonPanel({ panel }: Props) {
  const [pressed, setPressed] = useState(false);

  const handlePress = () => {
    if (panel.confirmBeforePublish) {
      Alert.alert('Confirm', panel.confirmationMessage || 'Send command?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes', onPress: () => sendCommand() },
      ]);
    } else {
      sendCommand();
    }
  };

  const sendCommand = () => {
    publish(panel.topic, panel.payload || '');
    setPressed(true);
    setTimeout(() => setPressed(false), 300);
  };

  const isSuccess = panel.defaultColor === 'success';
  const isDanger = panel.defaultColor === 'danger';

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        isSuccess && styles.btnSuccess,
        isDanger && styles.btnDanger,
        pressed && styles.btnPressed,
      ]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <Text style={styles.label}>{panel.panelName}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: '#1e3a5f',
    borderRadius: 12,
    padding: 16,
    margin: 4,
    alignItems: 'center',
    flex: 1,
    borderWidth: 1,
    borderColor: '#22d3ee33',
  },
  btnSuccess: { backgroundColor: '#14532d', borderColor: '#22c55e55' },
  btnDanger: { backgroundColor: '#450a0a', borderColor: '#ef444455' },
  btnPressed: { opacity: 0.6 },
  label: { color: '#f0f9ff', fontWeight: '700', fontSize: 14 },
});