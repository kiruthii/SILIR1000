import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert
} from 'react-native';
import { Connection } from '../utils/storage';

interface Props {
  connection: Connection;
  onPress: () => void;
  onDelete: () => void;
}

export default function ConnectionCard({ connection, onPress, onDelete }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  const statusColor =
    connection.status === 'connected' ? '#22c55e' :
    connection.status === 'error' ? '#ef4444' : '#64748b';

  const handleDelete = () => {
    setMenuOpen(false);
    Alert.alert(
      'Delete Connection',
      `Remove "${connection.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        activeOpacity={0.85}
      >
        {/* Status dot */}
        {/* <View style={[styles.dot, { backgroundColor: statusColor }]} /> */}

        {/* Text content */}
        <View style={styles.textBlock}>
          <Text style={styles.name} numberOfLines={1}>
            {connection.name}
          </Text>
          {/* <Text style={styles.host} numberOfLines={1} ellipsizeMode="middle">
            {connection.host}
            
          </Text> */}
          {/* <View style={styles.badge}>
            <Text style={styles.badgeText}>
              Port {connection.port}
            </Text> 
             <View style={[styles.statusPill, { backgroundColor: statusColor + '22' }]}>
               <Text style={[styles.statusPillText, { color: statusColor }]}>
                {connection.status === 'connected' ? '● Connected' :
                 connection.status === 'error' ? '● Error' : '○ Disconnected'}
              </Text> 
            </View> 
          </View> */}
        </View>

        {/* Menu button */}
        <TouchableOpacity
          style={styles.menuBtn}
          onPress={() => setMenuOpen(!menuOpen)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.menuDots}>⋮</Text>
        </TouchableOpacity>
      </TouchableOpacity>

      {/* Dropdown menu */}
      {menuOpen && (
        <View style={styles.dropdown}>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => { setMenuOpen(false); onPress(); }}
          >
            <Text style={styles.dropdownIcon}>▶</Text>
            <Text style={styles.dropdownText}>Open Dashboard</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={handleDelete}
          >
            <Text style={[styles.dropdownIcon, { color: '#ef4444' }]}>✕</Text>
            <Text style={[styles.dropdownText, { color: '#ef4444' }]}>
              Delete Connection
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1e293b',
    gap: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
    marginTop: 2,
    alignSelf: 'flex-start',
  },
  textBlock: {
    flex: 1,
    gap: 4,
    minWidth: 0,        // ← fixes text overflow/breaking
  },
  name: {
    color: '#f0f9ff',
    fontSize: 15,
    fontWeight: '700',
  },
  host: {
    color: '#64748b',
    fontSize: 11,
    letterSpacing: 0.2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  badgeText: {
    color: '#475569',
    fontSize: 11,
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  menuBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexShrink: 0,
  },
  menuDots: {
    color: '#64748b',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 24,
  },

  // Dropdown
  dropdown: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 12,
    marginTop: 4,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  dropdownIcon: {
    color: '#22d3ee',
    fontSize: 13,
    width: 16,
    textAlign: 'center',
  },
  dropdownText: {
    color: '#f0f9ff',
    fontSize: 14,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#1e293b',
    marginHorizontal: 16,
  },
});