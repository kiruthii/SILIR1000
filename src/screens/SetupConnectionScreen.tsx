import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, Switch,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { saveConfig, Connection } from '../utils/storage';

export default function SetupConnectionScreen({ navigation }: any) {
  const { addConnection } = useApp();
  const [form, setForm] = useState({
    name: '',
    host: '',
    port: '8884',
    username: '',
    password: '',
    useSSL: true,
  });

  const set = (key: string, val: any) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    if (!form.name.trim() || !form.host.trim()) {
      Alert.alert('Required Fields', 'Please enter Connection Name and Host.');
      return;
    }

    const id = Date.now().toString();
    const newConn: Connection = {
      id,
      name: form.name,
      host: form.host,
      port: form.port,
      status: 'disconnected',
    };

    const config = {
      connections: [{
        connectionId: id,
        connectionName: form.name,
        host: form.host,
        port: parseInt(form.port),
        webPort: parseInt(form.port),
        username: form.username,
        password: form.password,
        connectionType: form.useSSL ? 'ssl' : 'ws',
        webConnectionType: 'ws',
      }],
      dashboards: [{
        dashboardId: 'dash_1',
        dashboardName: form.name,
        connectionId: id,
      }],
      panels: [],
    };

    await addConnection(newConn);
    await saveConfig(id, config);
    Alert.alert('✅ Saved', 'Connection saved successfully!');
    navigation.goBack();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
    >
      <Text style={styles.heading}>New Connection</Text>

      {[
        { label: 'Connection Name', field: 'name', placeholder: 'My SILIR Device' },
        { label: 'Broker Host', field: 'host', placeholder: 'xxx.hivemq.cloud' },
        { label: 'Port', field: 'port', placeholder: '8884', keyboard: 'numeric' },
        { label: 'Username', field: 'username', placeholder: 'username' },
        { label: 'Password', field: 'password', placeholder: '••••••••', secure: true },
      ].map((f) => (
        <View key={f.field} style={styles.field}>
          <Text style={styles.label}>{f.label}</Text>
          <TextInput
            style={styles.input}
            placeholder={f.placeholder}
            placeholderTextColor="#475569"
            value={(form as any)[f.field]}
            onChangeText={(v) => set(f.field, v)}
            secureTextEntry={f.secure}
            keyboardType={(f.keyboard as any) || 'default'}
            autoCapitalize="none"
          />
        </View>
      ))}

      <View style={styles.switchRow}>
        <Text style={styles.label}>Use SSL / TLS (WSS)</Text>
        <Switch
          value={form.useSSL}
          onValueChange={(v) => set('useSSL', v)}
          trackColor={{ true: '#22d3ee', false: '#334155' }}
          thumbColor="#ffffff"
        />
      </View>

      <TouchableOpacity style={styles.btn} onPress={handleSave}>
        <Text style={styles.btnText}>Save Connection</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  heading: { color: '#f0f9ff', fontSize: 22, fontWeight: '700', marginBottom: 24 },
  field: { marginBottom: 16 },
  label: { color: '#94a3b8', fontSize: 13, marginBottom: 6 },
  input: {
    backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#1e293b',
    borderRadius: 10, padding: 14, color: '#f0f9ff', fontSize: 15,
  },
  switchRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginVertical: 16,
  },
  btn: {
    backgroundColor: '#22d3ee', borderRadius: 12,
    padding: 16, alignItems: 'center', marginTop: 24,
  },
  btnText: { color: '#0a0f1e', fontWeight: '700', fontSize: 16 },
});