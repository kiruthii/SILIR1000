import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import {
  loadConnections,
  saveConnections,
  Connection,
} from '../utils/storage';

type MqttStatus = 'connected' | 'disconnected' | 'connecting' | 'error';

interface AppContextType {
  connections: Connection[];
  addConnection: (conn: Connection) => Promise<void>;
  deleteConnection: (id: string) => Promise<void>;
  mqttData: Record<string, any>;
  updateMqttData: (topic: string, data: any) => void;
  mqttStatus: MqttStatus;
  setMqttStatus: (status: MqttStatus) => void;
  // ✅ In-memory config map
  configMap: Record<string, any>;
  setConfigMap: (id: string, config: any) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [connections, setConnections]     = useState<Connection[]>([]);
  const [mqttData, setMqttData]           = useState<Record<string, any>>({});
  const [mqttStatus, setMqttStatus]       = useState<MqttStatus>('disconnected');
  const [configMap, setConfigMapState]    = useState<Record<string, any>>({});

  useEffect(() => {
    loadConnections().then(setConnections);
  }, []);

  const addConnection = async (conn: Connection): Promise<void> => {
    const updated = [...connections, conn];
    setConnections(updated);
    await saveConnections(updated);
  };

  const deleteConnection = async (id: string): Promise<void> => {
    const updated = connections.filter((c) => c.id !== id);
    setConnections(updated);
    await saveConnections(updated);
    // Also remove from configMap
    setConfigMapState((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const updateMqttData = (topic: string, data: any): void => {
    setMqttData((prev) => ({ ...prev, [topic]: data }));
  };

  // ✅ Save config to in-memory map
  const setConfigMap = (id: string, config: any): void => {
    setConfigMapState((prev) => ({ ...prev, [id]: config }));
    console.log('💾 ConfigMap saved for id:', id);
    console.log('   host    :', config?.connections?.[0]?.host);
    console.log('   username:', config?.connections?.[0]?.username);
    console.log('   panels  :', config?.panels?.length);
  };

  return (
    <AppContext.Provider
      value={{
        connections,
        addConnection,
        deleteConnection,
        mqttData,
        updateMqttData,
        mqttStatus,
        setMqttStatus,
        configMap,
        setConfigMap,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};