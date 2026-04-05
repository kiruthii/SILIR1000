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
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [mqttData, setMqttData] = useState<Record<string, any>>({});
  const [mqttStatus, setMqttStatus] = useState<MqttStatus>('disconnected');

  useEffect(() => {
    loadConnections().then(setConnections);
  }, []);

  const addConnection = async (conn: Connection): Promise<void> => {
    setConnections((prev) => {
      // If same id already exists, replace it (re-import case)
      const exists = prev.some((c) => c.id === conn.id);
      const updated = exists
        ? prev.map((c) => (c.id === conn.id ? conn : c))
        : [...prev, conn];
      saveConnections(updated);
      return updated;
    });
  };

  const deleteConnection = async (id: string): Promise<void> => {
    setConnections((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      saveConnections(updated);
      return updated;
    });
  };

  const updateMqttData = (topic: string, data: any): void => {
    setMqttData((prev) => ({ ...prev, [topic]: data }));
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