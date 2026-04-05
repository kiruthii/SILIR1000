import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, StatusBar, ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useApp } from '../context/AppContext';
import { saveConfig, loadConfig, Connection } from '../utils/storage';
import { validateConfig } from '../utils/jsonParser';
import ConnectionCard from '../components/ConnectionCard';

export default function HomeScreen({ navigation }: any) {
  const { connections, addConnection, deleteConnection } = useApp();
  const [importing, setImporting] = useState(false);

  const importJSON = async () => {
    try {
      setImporting(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
      });
      if (result.canceled) return;

      const content = await FileSystem.readAsStringAsync(result.assets[0].uri);
      const config = JSON.parse(content);

      if (!validateConfig(config)) {
        Alert.alert('Invalid File', 'This is not a valid SILIR config JSON.');
        return;
      }

      const conn = config.connections?.[0];
      if (!conn) {
        Alert.alert('Error', 'No connection found in JSON.');
        return;
      }

      // Read ALL fields directly from the JSON — never lose the host
      const newConn: Connection = {
        id: conn.connectionId || Date.now().toString(),
        name: conn.connectionName || 'Imported Device',
        host: conn.host || '369ff97e18e2465995398bc3dd279528.s1.eu.hivemq.cloud',           // keep raw, full config has it
        port: String(conn.webPort || conn.port || 8884),
        status: 'disconnected',
      };

      // Always save the full raw config — overwrite any old cached version
      await saveConfig(newConn.id, config);
      // Then update the connection list
      await addConnection(newConn);

      Alert.alert('Imported', `"${newConn.name}" added successfully!`);
    } catch (e: any) {
      Alert.alert('Error', 'Failed to import: ' + e.message);
    } finally {
      setImporting(false);
    }
  };

  const openDashboard = async (conn: Connection) => {
    const config = await loadConfig(conn.id);
    if (!config) {
      Alert.alert('No Config', 'Please import a JSON config for this connection.');
      return;
    }

    // Debug: confirm host is present before navigating
    const host = config.connections?.[0]?.host;
    console.log('Opening dashboard, host from config:', host);

    navigation.navigate('Dashboard', { config, connectionId: conn.id });
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Connection', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteConnection(id) },
    ]);
  };

  const exportBackup = async () => {
    try {
      if (!FileSystem.documentDirectory) {
        throw new Error('Document directory is unavailable');
      }
      const path = FileSystem.documentDirectory + 'silir_backup.json';
      await FileSystem.writeAsStringAsync(
        path,
        JSON.stringify({ connections }, null, 2)
      );
      await Sharing.shareAsync(path);
    } catch (e: any) {
      Alert.alert('Error', 'Export failed: ' + e.message);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0f1e" />

      <View style={styles.header}>
        <Text style={styles.title}>⚡ SILIR Farm</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={exportBackup} style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>↑ Backup</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={importJSON} style={styles.iconBtn}>
            {importing
              ? <ActivityIndicator size="small" color="#22d3ee" />
              : <Text style={styles.iconBtnText}>↓ Import</Text>
            }
          </TouchableOpacity>
        </View>
      </View>

      {connections.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📡</Text>
          <Text style={styles.emptyTitle}>No Connections Yet</Text>
          <Text style={styles.emptyText}>
            Import your SILIR JSON config or set up manually
          </Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={importJSON}>
            <Text style={styles.primaryBtnText}>↓ Import JSON Config</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => navigation.navigate('Setup')}
          >
            <Text style={styles.secondaryBtnText}>Manual Setup</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={connections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <ConnectionCard
              connection={item}
              onPress={() => openDashboard(item)}
              onDelete={() => handleDelete(item.id)}
            />
          )}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Setup')}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  title: {
    color: '#f0f9ff',
    fontSize: 22,
    fontWeight: '700',
    flex: 1,
  },
   headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  iconBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    minWidth: 80,
  },
  iconBtnText: {
    color: '#22d3ee',
    fontSize: 13,
    fontWeight: '600',
  },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyIcon: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { color: '#f0f9ff', fontSize: 22, fontWeight: '700', marginBottom: 8 },
  emptyText: { color: '#64748b', textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  primaryBtn: {
    backgroundColor: '#22d3ee', borderRadius: 12,
    paddingVertical: 14, paddingHorizontal: 32, marginBottom: 12, width: '100%',
    alignItems: 'center',
  },
  primaryBtnText: { color: '#0a0f1e', fontWeight: '700', fontSize: 16 },
  secondaryBtn: {
    borderWidth: 1, borderColor: '#22d3ee44', borderRadius: 12,
    paddingVertical: 14, paddingHorizontal: 32, width: '100%', alignItems: 'center',
  },
  secondaryBtnText: { color: '#22d3ee', fontWeight: '600', fontSize: 16 },
  fab: {
    position: 'absolute', bottom: 32, right: 24,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#22d3ee', justifyContent: 'center', alignItems: 'center',
    elevation: 8,
  },
  fabText: { color: '#0a0f1e', fontSize: 28, fontWeight: '700', lineHeight: 32 },
});