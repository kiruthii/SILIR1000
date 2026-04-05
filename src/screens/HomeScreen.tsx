import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, StatusBar, ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

import * as Sharing from 'expo-sharing';
import { useApp } from '../context/AppContext';
import { saveConfig, Connection } from '../utils/storage';
import { validateConfig } from '../utils/jsonParser';
import ConnectionCard from '../components/ConnectionCard';
import * as FileSystem from 'expo-file-system/legacy';
export default function HomeScreen({ navigation }: any) {
  const {
    connections,
    addConnection,
    deleteConnection,
    configMap,
    setConfigMap,
  } = useApp();
  const [importing, setImporting] = useState(false);

  // ─── Import JSON ─────────────────────────────────────────────────
  const importJSON = async () => {
  try {
    setImporting(true);

    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled) {
      console.log('❌ User cancelled file picker');
      return;
    }

    const asset = result.assets[0];
    console.log('📄 File selected:');
    console.log('   name:', asset.name);
    console.log('   uri :', asset.uri);
    console.log('   size:', asset.size);
    console.log('   type:', asset.mimeType);

    // Read content
    let content: string;
    try {
      content = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      console.log('📃 File read, length:', content.length);
    } catch (readErr: any) {
      Alert.alert('Read Error', 'Could not read file: ' + readErr.message);
      return;
    }

    // Parse JSON
    let config: any;
    try {
      config = JSON.parse(content);
      console.log('✅ JSON parsed successfully');
    } catch {
      Alert.alert('Parse Error', 'File is not valid JSON.');
      return;
    }

    // Validate
    if (!validateConfig(config)) {
      Alert.alert(
        'Invalid Config',
        'Not a valid SILIR config.\nFile must have connections, dashboards and panels.'
      );
      return;
    }

    const conn = config.connections?.[0];
    if (!conn?.host || !conn?.username) {
      Alert.alert('Missing Data', 'Config is missing host or username.');
      return;
    }

    const id = conn.connectionId || Date.now().toString();

    const newConn: Connection = {
      id,
      name:   conn.connectionName || 'Imported Device',
      host:   conn.host,
      port:   String(conn.port || 8883),
      status: 'disconnected',
    };

    console.log('=== IMPORT SUCCESS ===');
    console.log('host    :', conn.host);
    console.log('user    :', conn.username);
    console.log('panels  :', config.panels?.length);
    console.log('======================');

    setConfigMap(id, config);
    await saveConfig(id, config);
    await addConnection(newConn);

    Alert.alert(
      '✅ Imported',
      `"${newConn.name}"\n${config.panels?.length || 0} panels loaded.`
    );
  } catch (e: any) {
    console.error('❌ Import error:', e.message);
    Alert.alert('Error', e.message);
  } finally {
    setImporting(false);
  }
};

  // ─── Open Dashboard ───────────────────────────────────────────────
  const openDashboard = (conn: Connection) => {
    // ✅ Read from in-memory configMap — always has full credentials
    const config = configMap[conn.id];

    console.log('=== OPEN DASHBOARD ===');
    console.log('conn.id  :', conn.id);
    console.log('found    :', !!config);
    console.log('host     :', config?.connections?.[0]?.host);
    console.log('username :', config?.connections?.[0]?.username);
    console.log('password :', config?.connections?.[0]?.password);
    console.log('panels   :', config?.panels?.length);
    console.log('======================');

    if (!config) {
      Alert.alert(
        'Config Not Found',
        'Please delete this connection and re-import the JSON file.',
        [{ text: 'OK' }]
      );
      return;
    }

    if (!config.connections?.[0]?.host) {
      Alert.alert(
        'Host Missing',
        'Broker host is empty in config.\nPlease re-import the JSON file.',
        [{ text: 'OK' }]
      );
      return;
    }

    navigation.navigate('Dashboard', { config });
  };

  // ─── Delete ───────────────────────────────────────────────────────
  const handleDelete = (id: string) => {
    Alert.alert('Delete Connection', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteConnection(id),
      },
    ]);
  };

  // ─── Backup ───────────────────────────────────────────────────────
  const exportBackup = async () => {
    try {
      if (!FileSystem.documentDirectory) {
        throw new Error('Document directory unavailable');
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

  // ─── UI ───────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0f1e" />

      {/* Header */}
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

      {/* Body */}
      {connections.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📡</Text>
          <Text style={styles.emptyTitle}>No Connections Yet</Text>
          <Text style={styles.emptyText}>
            Import your SILIR JSON config file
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
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ConnectionCard
              connection={item}
              onPress={() => openDashboard(item)}
              onDelete={() => handleDelete(item.id)}
            />
          )}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Setup')}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0f1e',
  },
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
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 52,
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#f0f9ff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyText: {
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  primaryBtn: {
    backgroundColor: '#22d3ee',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#0a0f1e',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: '#22d3ee44',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: '#22d3ee',
    fontWeight: '600',
    fontSize: 16,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#22d3ee',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  fabText: {
    color: '#0a0f1e',
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 32,
  },
});