export interface SensorData {
  accelerometer: number; // g-force
  vibration: number; // RMS
  pressure: number; // kPa
  temperature: number; // Celsius
  gas: number; // % Volume CO/CH4
}

export interface Location {
  x: number; // Longitude
  y: number; // Latitude
  z: number; // Depth in meters
}

export const SENSOR_THRESHOLDS = {
  accelerometer: 3.5,
  vibration: 10.0,
  pressure: 120.0,
  temperature: 45.0,
  gas: 1.5,
} as const;

export const SAFETY_STATION: Location = {
  x: 79.583333, // 79°35'00" E
  y: 18.666667, // 18°40'00" N
  z: -50, // -50 meters
};

export type AlertStatus = 'normal' | 'initial-alert' | 'worker-escalation' | 'rescued';

export interface MineUnit {
  id: string;
  name: string;
  zone: string;
  location: Location;
  sensors: SensorData;
  status: AlertStatus;
  battery: number; // 0-100%
  signal: number; // 0-100%
  lastUpdate: Date;
  alertCause?: string[];
  rescueETA?: string;
  messages: Message[];
  hasUnreadMessage: boolean;
}

export interface Message {
  id: string;
  from: 'worker' | 'control';
  text: string;
  timestamp: Date;
}

export interface AlertEvent {
  unitId: string;
  timestamp: Date;
  type: 'sensor' | 'escalation' | 'rescued';
  sensors: SensorData;
  location: Location;
  cause?: string[];
}
