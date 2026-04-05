import type { MqttClient } from 'precompiled-mqtt';
import mqtt from 'precompiled-mqtt';

let client: MqttClient | null = null;

export interface BrokerConfig {
  host: string;
  port?: number;
  username?: string;
  password?: string;
  clientId?: string;
}

export const connect = (
  broker: BrokerConfig,
  onMessage: (topic: string, payload: any) => void,
  onConnect: () => void,
  onError: (err: Error) => void
): void => {
  if (client) {
    client.end(true);
    client = null;
  }

  // ✅ All from broker object — zero hardcoding
  const host     = broker.host?.trim()     ?? '';
  const username = broker.username?.trim() ?? '';
  const password = broker.password?.trim() ?? '';
  const clientId = broker.clientId?.trim() ||
    `silir_${Math.random().toString(16).slice(2, 8)}`;

  // HiveMQ Cloud WSS port
  const url = `wss://${host}:8884/mqtt`;

  console.log('🔌 URL      :', url);
  console.log('👤 Username :', username);
  console.log('🔑 Password :', password);
  console.log('🪪 ClientID :', clientId);

  if (!host) {
    console.error('❌ Cannot connect — host is empty');
    onError(new Error('Host is empty'));
    return;
  }

  client = mqtt.connect(url, {
    username,
    password,
    clientId,
    clean: true,
    protocolVersion: 4,
    reconnectPeriod: 5000,
    connectTimeout: 20000,
    rejectUnauthorized: false,
  });

  console.log('⏳ MQTT client created, waiting...');

  client.on('connect', () => {
    console.log('✅ MQTT Connected!');
    onConnect();
  });

  client.on('message', (topic: string, message: Buffer) => {
    try {
      const payload = JSON.parse(message.toString());
      onMessage(topic, payload);
    } catch {
      onMessage(topic, message.toString());
    }
  });

  client.on('error', (err: Error) => {
    console.error('❌ MQTT Error:', err.message);
    onError(err);
  });

  client.on('close',     () => console.log('🔒 MQTT closed'));
  client.on('offline',   () => console.log('📴 MQTT offline'));
  client.on('reconnect', () => console.log('🔄 MQTT reconnecting...'));
};

export const subscribe = (topics: string[]): void => {
  if (!client) return;
  topics.forEach((topic) => {
    client!.subscribe(topic, { qos: 0 }, (err) => {
      if (!err) console.log('📡 Subscribed:', topic);
      else      console.error('❌ Subscribe failed:', topic, err.message);
    });
  });
};

export const publish = (topic: string, payload: string): void => {
  if (!client) {
    console.warn('⚠️ MQTT not connected');
    return;
  }
  client.publish(topic, payload, { qos: 0 }, (err) => {
    if (!err) console.log('📤 Published:', topic, '->', payload);
    else      console.error('❌ Publish failed:', err.message);
  });
};

export const disconnect = (): void => {
  if (client) {
    client.end(true);
    client = null;
    console.log('🔌 MQTT disconnected');
  }
};