import React, { useEffect, useRef } from 'react';
import {
  ScrollView, View, Text, StyleSheet, ActivityIndicator,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { connect, subscribe, disconnect } from '../services/mqttService';
import { extractValue } from '../utils/jsonParser';
import GaugePanel from '../components/panels/GaugePanel';
import LEDPanel from '../components/panels/LEDPanel';
import ButtonPanel from '../components/panels/ButtonPanel';
import LogPanel from '../components/panels/LogPanel';
import LayoutPanel from '../components/panels/LayoutPanel';

export default function DashboardScreen({ route }: any) {
  const { config } = route.params;
  const { mqttData, updateMqttData, setMqttStatus, mqttStatus } = useApp();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    // ✅ Hardcoded topics from your JSON
    const subTopics = [
      'Demo123/CH1',
      'Demo123/DATA',
      'Demo123/CH2',
      'Demo123/REPLY',
    ];

    console.log('📡 Topics:', subTopics);
    setMqttStatus('connecting');

    connect(
      {
        host: '369ff97e18e2465995398bc3dd279528.s1.eu.hivemq.cloud',
        port: 8884,
        username: 'Demo123',
        password: 'Demo$123',
        clientId: 'silir_app_001',
      },
      (topic, data) => {
        if (mountedRef.current) {
          console.log('📨 Message:', topic, JSON.stringify(data));
          updateMqttData(topic, data);
        }
      },
      () => {
        if (mountedRef.current) {
          console.log('✅ Connected! Subscribing...');
          setMqttStatus('connected');
          subscribe(subTopics);
        }
      },
      (err) => {
        if (mountedRef.current) {
          console.error('❌ Connection error:', err.message);
          setMqttStatus('error');
        }
      }
    );

    return () => {
      mountedRef.current = false;
      disconnect();
      setMqttStatus('disconnected');
    };
  }, []);

  const getValue = (panel: any) => {
    const topicData = mqttData[panel.topic];
    if (!topicData) return null;
    if (panel.isJSONPayload && panel.jsonPath) {
      return extractValue(topicData, panel.jsonPath);
    }
    return typeof topicData === 'string'
      ? topicData
      : JSON.stringify(topicData);
  };

  const renderPanel = (panel: any) => {
    const value = getValue(panel);
    switch (panel.type) {
      case 'layout-decorator':
        return <LayoutPanel key={panel.panelId} panel={panel} />;
      case 'gauge':
        return <GaugePanel key={panel.panelId} panel={panel} value={value} />;
      case 'led':
        return <LEDPanel key={panel.panelId} panel={panel} value={value} />;
      case 'button':
        return <ButtonPanel key={panel.panelId} panel={panel} />;
      case 'log':
        return <LogPanel key={panel.panelId} panel={panel} value={value} />;
      default:
        return null;
    }
  };

  const dashboard = config.dashboards?.[0];
  const panels: any[] = config.panels?.filter(
    (p: any) => p.dashboardId === dashboard?.dashboardId
  ) || [];

  const renderRows = () => {
    const rows: React.ReactNode[] = [];
    let i = 0;
    while (i < panels.length) {
      const panel = panels[i];
      const isFullWidth =
        panel.panelWidth === '100' || panel.type === 'layout-decorator';

      if (isFullWidth) {
        rows.push(
          <View key={`row-${i}`} style={styles.fullRow}>
            {renderPanel(panel)}
          </View>
        );
        i++;
      } else {
        const next = panels[i + 1];
        const nextIsHalf =
          next &&
          next.panelWidth !== '100' &&
          next.type !== 'layout-decorator';
        rows.push(
          <View key={`row-${i}`} style={styles.halfRow}>
            {renderPanel(panel)}
            {nextIsHalf ? renderPanel(next) : null}
          </View>
        );
        i += nextIsHalf ? 2 : 1;
      }
    }
    return rows;
  };

  const statusColor =
    mqttStatus === 'connected' ? '#22c55e' :
    mqttStatus === 'error' ? '#ef4444' :
    mqttStatus === 'connecting' ? '#f59e0b' : '#64748b';

  const statusText =
    mqttStatus === 'connected' ? '● Live Data' :
    mqttStatus === 'connecting' ? 'Connecting...' :
    mqttStatus === 'error' ? '● Connection Failed' : '● Disconnected';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Status Bar */}
      <View style={styles.statusBar}>
        {mqttStatus === 'connecting' ? (
          <ActivityIndicator
            size="small"
            color="#f59e0b"
            style={{ marginRight: 8 }}
          />
        ) : (
          <View style={[styles.dot, { backgroundColor: statusColor }]} />
        )}
        <Text style={[styles.statusText, { color: statusColor }]}>
          {statusText}
        </Text>
      </View>

      {/* Dashboard Name */}
      <View style={styles.dashHeader}>
        <Text style={styles.dashName}>
          {dashboard?.dashboardName || 'Dashboard'}
        </Text>
      </View>

      {/* Panels */}
      {panels.length === 0 ? (
        <View style={styles.noPanels}>
          <Text style={styles.noPanelsText}>
            No panels found in config.{'\n'}
            Import your SILIR JSON file.
          </Text>
        </View>
      ) : (
        renderRows()
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '600' },
  dashHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dashName: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  fullRow: { width: '100%' },
  halfRow: { flexDirection: 'row' },
  noPanels: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 60,
  },
  noPanelsText: {
    color: '#475569',
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 14,
  },
});