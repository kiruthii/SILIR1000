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

  // ── Parse everything from JSON config ──────────────────────────
  const rawConn   = config?.connections?.[0]  ?? {};
  const dashboard = config?.dashboards?.[0]   ?? {};
  const dashId    = dashboard?.dashboardId    ?? '';
  const allPanels = (config?.panels ?? []) as any[];
  const panels    = allPanels.filter((p: any) => p.dashboardId === dashId);

  // All unique subscribe topics
  const subTopics: string[] = [
    ...new Set(
      panels
        .filter((p: any) => p.mqttType === 'sub' && p.topic)
        .map((p: any) => p.topic as string)
    ),
  ];

  // Broker from JSON
  const broker = {
    host:     String(rawConn.host     ?? '').trim(),
    port:     8884,
    username: String(rawConn.username ?? '').trim(),
    password: String(rawConn.password ?? '').trim(),
    clientId: String(
      rawConn.clientId ??
      `silir_${Math.random().toString(16).slice(2, 8)}`
    ).trim(),
  };

  // console.log('=== DASHBOARD FROM JSON ===');
  // console.log('host     :', broker.host);
  // console.log('username :', broker.username);
  // console.log('password :', broker.password);
  // console.log('clientId :', broker.clientId);
  // console.log('dashId   :', dashId);
  // console.log('panels   :', panels.length);
  // console.log('topics   :', subTopics);
  // console.log('===========================');

  // ── MQTT connect ───────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;

    if (!broker.host) {
      console.error('❌ Host is empty');
      setMqttStatus('error');
      return;
    }

    setMqttStatus('connecting');

    connect(
      broker,
      (topic, data) => {
        if (mountedRef.current) {
          console.log('📨', topic, JSON.stringify(data));
          updateMqttData(topic, data);
        }
      },
      () => {
        if (mountedRef.current) {
          console.log('✅ MQTT Connected!');
          setMqttStatus('connected');
          subscribe(subTopics);
        }
      },
      (err) => {
        if (mountedRef.current) {
          console.error('❌ MQTT Error:', err.message);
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

  // ── Value extractor ────────────────────────────────────────────
  const getValue = (panel: any): any => {
    const topicData = mqttData[panel.topic];
    if (topicData === undefined || topicData === null) return null;
    if (panel.isJSONPayload && panel.jsonPath) {
      return extractValue(topicData, panel.jsonPath);
    }
    return typeof topicData === 'string'
      ? topicData
      : JSON.stringify(topicData);
  };

  // ── Panel renderer ─────────────────────────────────────────────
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

  // ── Row layout ─────────────────────────────────────────────────
  const renderRows = () => {
    const rows: React.ReactNode[] = [];
    let i = 0;
    while (i < panels.length) {
      const panel = panels[i];
      const isFullWidth =
        panel.panelWidth === '100' ||
        panel.type === 'layout-decorator';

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
            {nextIsHalf
              ? renderPanel(next)
              : <View style={{ flex: 1 }} />
            }
          </View>
        );
        i += nextIsHalf ? 2 : 1;
      }
    }
    return rows;
  };

  // ── Status ─────────────────────────────────────────────────────
  const statusColor =
    mqttStatus === 'connected'  ? '#22c55e' :
    mqttStatus === 'error'      ? '#ef4444' :
    mqttStatus === 'connecting' ? '#f59e0b' : '#64748b';

  const statusText =
    mqttStatus === 'connected'  ? '● Live Data'          :
    mqttStatus === 'connecting' ? 'Connecting...'        :
    mqttStatus === 'error'      ? '● Connection Failed'  :
                                  '● Disconnected';

  // ── UI ─────────────────────────────────────────────────────────
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Status bar */}
      <View style={styles.statusBar}>
        {mqttStatus === 'connecting' ? (
          <ActivityIndicator size="small" color="#f59e0b" />
        ) : (
          ''
        )}
        <Text style={[styles.statusText, { color: statusColor }]}>
          {statusText}
        </Text>
        <Text style={styles.infoText}>
          {panels.length} panels · {subTopics.length} topics
        </Text>
      </View>

      {/* Dashboard name */}
      <View style={styles.dashHeader}>
        <Text style={styles.dashName} numberOfLines={2}>
          {dashboard?.dashboardName || 'Dashboard'}
        </Text>
        <Text style={styles.brokerInfo} numberOfLines={1}>
          {broker.host || 'No host'}
        </Text>
      </View>

      {/* Panels */}
      {panels.length === 0 ? (
        <View style={styles.noPanels}>
          <Text style={styles.noPanelsIcon}>📭</Text>
          <Text style={styles.noPanelsText}>
            No panels found.{'\n'}Import your SILIR JSON file.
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
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  dot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  statusText: { fontSize: 12, fontWeight: '600', flex: 1 },
  infoText: { color: '#334155', fontSize: 10 },
  dashHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#0f172a',
    gap: 2,
  },
  dashName: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  brokerInfo: { color: '#1e3a5f', fontSize: 10 },
  fullRow: { width: '100%' },
  halfRow: { flexDirection: 'row' },
  noPanels: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 80,
    gap: 16,
  },
  noPanelsIcon: { fontSize: 40 },
  noPanelsText: {
    color: '#475569',
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 14,
  },
});