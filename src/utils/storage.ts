import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Connection {
  id: string;
  name: string;
  host: string;
  port: string;
  status: 'connected' | 'disconnected' | 'error';
}

export interface SilirConfig {
  connections: any[];
  dashboards: any[];
  panels: any[];
}

export const saveConnections = async (connections: Connection[]): Promise<void> => {
  await AsyncStorage.setItem('connections', JSON.stringify(connections));
};

export const loadConnections = async (): Promise<Connection[]> => {
  const data = await AsyncStorage.getItem('connections');
  return data ? JSON.parse(data) : [];
};

export const saveConfig = async (id: string, config: SilirConfig): Promise<void> => {
  await AsyncStorage.setItem(`config_${id}`, JSON.stringify(config));
};

export const loadConfig = async (id: string): Promise<SilirConfig | null> => {
  const data = await AsyncStorage.getItem(`config_${id}`);
  return data ? JSON.parse(data) : null;
};

export const deleteConfig = async (id: string): Promise<void> => {
  await AsyncStorage.removeItem(`config_${id}`);
};