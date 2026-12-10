import AsyncStorage from "@react-native-async-storage/async-storage";

export type TransportMedium =
  | "AUTO_SMART"
  | "WIFI_DIRECT"
  | "BLUETOOTH_MESH"
  | "CELLULAR_5G"
  | "OFFLINE_LOCAL";

export type RadioState = "IDLE" | "TRANSMITTING" | "RECEIVING" | "CONNECTING";

export interface PeerDevice {
  id: string;
  name: string;
  distanceMeters: number;
  medium: TransportMedium;
  hops: number;
  status: "READY" | "TALKING";
}

type EventPayload =
  | { type: "STATE"; payload: RadioState }
  | { type: "DB_LEVEL"; payload: number }
  | { type: "AUDIO_BURST"; payload: { speaker: string; base64Audio: string } }
  | { type: "TRANSCRIPT"; payload: { speaker: string; text: string } }
  | { type: "PEERS"; payload: PeerDevice[] }
  | {
      type: "CONNECTION_STATUS";
      payload: "CONNECTED" | "DISCONNECTED" | "CONNECTING";
    };

type Listener = (event: EventPayload) => void;

const RELAY_STORAGE_KEY = "PULSE_RELAY_URL";

class TransportManager {
  private ws: WebSocket | null = null;
  private channelCode: string = "849210";
  private deviceName: string = "Unit-" + Math.floor(10 + Math.random() * 89);
  private medium: TransportMedium = "AUTO_SMART";
  private radioState: RadioState = "IDLE";
  private relayUrl: string = "ws://192.168.1.100:8080";
  private listeners: Set<Listener> = new Set();

  constructor() {
    AsyncStorage.getItem(RELAY_STORAGE_KEY).then((saved) => {
      if (saved) this.relayUrl = saved;
    });
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(event: EventPayload) {
    this.listeners.forEach((fn) => fn(event));
  }

  getRelayUrl() {
    return this.relayUrl;
  }

  getDeviceName() {
    return this.deviceName;
  }

  async setRelayUrl(url: string) {
    const cleaned = url.trim();
    this.relayUrl = cleaned;
    await AsyncStorage.setItem(RELAY_STORAGE_KEY, cleaned);
    if (this.channelCode) {
      this.connect(this.channelCode, this.medium);
    }
  }

  setMedium(medium: TransportMedium) {
    this.medium = medium;
  }

  connect(channelCode: string, medium: TransportMedium = "AUTO_SMART") {
    this.channelCode = channelCode;
    this.medium = medium;

    if (this.ws) {
      try {
        this.ws.close();
      } catch {}
      this.ws = null;
    }

    this.emit({ type: "CONNECTION_STATUS", payload: "CONNECTING" });

    try {
      const socket = new WebSocket(this.relayUrl);
      this.ws = socket;

      socket.onopen = () => {
        this.emit({ type: "CONNECTION_STATUS", payload: "CONNECTED" });
        socket.send(
          JSON.stringify({
            type: "JOIN",
            channel: this.channelCode,
            name: this.deviceName,
            medium: this.medium,
          }),
        );
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === "PEERS") {
            this.emit({ type: "PEERS", payload: msg.peers });
          } else if (msg.type === "PTT_START") {
            this.radioState = "RECEIVING";
            this.emit({ type: "STATE", payload: "RECEIVING" });
            this.emit({
              type: "TRANSCRIPT",
              payload: {
                speaker: msg.name,
                text: "Incoming voice transmission...",
              },
            });
          } else if (msg.type === "DB_LEVEL") {
            this.emit({ type: "DB_LEVEL", payload: msg.db });
          } else if (msg.type === "AUDIO_BURST") {
            this.emit({
              type: "AUDIO_BURST",
              payload: { speaker: msg.name, base64Audio: msg.audio },
            });
          } else if (msg.type === "PTT_END") {
            this.radioState = "IDLE";
            this.emit({ type: "STATE", payload: "IDLE" });
          }
        } catch {}
      };

      socket.onerror = () => {
        this.emit({ type: "CONNECTION_STATUS", payload: "DISCONNECTED" });
      };

      socket.onclose = () => {
        this.emit({ type: "CONNECTION_STATUS", payload: "DISCONNECTED" });
      };
    } catch {
      this.emit({ type: "CONNECTION_STATUS", payload: "DISCONNECTED" });
    }
  }

  startTransmit() {
    if (this.radioState === "RECEIVING") return false;
    this.radioState = "TRANSMITTING";
    this.emit({ type: "STATE", payload: "TRANSMITTING" });
    this.sendRaw({
      type: "PTT_START",
      channel: this.channelCode,
      name: this.deviceName,
    });
    return true;
  }

  sendMeterLevel(db: number) {
    if (this.radioState !== "TRANSMITTING") return;
    this.sendRaw({
      type: "DB_LEVEL",
      channel: this.channelCode,
      db,
    });
  }

  stopTransmit(base64Audio?: string) {
    if (this.radioState !== "TRANSMITTING") return;

    if (base64Audio) {
      this.sendRaw({
        type: "AUDIO_BURST",
        channel: this.channelCode,
        name: this.deviceName,
        audio: base64Audio,
      });
    }

    this.sendRaw({
      type: "PTT_END",
      channel: this.channelCode,
      name: this.deviceName,
    });

    this.radioState = "IDLE";
    this.emit({ type: "STATE", payload: "IDLE" });
  }

  private sendRaw(data: object) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }
}

export const radioEngine = new TransportManager();
