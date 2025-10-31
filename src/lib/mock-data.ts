import { MineUnit, SensorData, Location } from '@/types/mine-system';

export function generateMockSensors(isAlert: boolean = false): SensorData {
  if (isAlert) {
    return {
      accelerometer: 4.2 + Math.random() * 2,
      vibration: 12.5 + Math.random() * 5,
      pressure: 115.0 + Math.random() * 10,
      temperature: 42.0 + Math.random() * 5,
      gas: 1.2 + Math.random() * 0.5,
    };
  }

  return {
    accelerometer: 1.0 + Math.random() * 2,
    vibration: 5.0 + Math.random() * 3,
    pressure: 100.0 + Math.random() * 15,
    temperature: 25.0 + Math.random() * 15,
    gas: 0.5 + Math.random() * 0.8,
  };
}

export const MOCK_UNITS: MineUnit[] = [
  {
    id: 'unit-001',
    name: 'Minalloon Unit 001',
    zone: 'Sector A-1',
    location: { x: 79.583, y: 18.666, z: -120 },
    sensors: generateMockSensors(),
    status: 'normal',
    battery: 85,
    signal: 92,
    lastUpdate: new Date(),
    messages: [],
    hasUnreadMessage: false,
  },
  {
    id: 'unit-002',
    name: 'Minalloon Unit 002',
    zone: 'Sector B-2',
    location: { x: 79.584, y: 18.667, z: -145 },
    sensors: generateMockSensors(),
    status: 'normal',
    battery: 72,
    signal: 78,
    lastUpdate: new Date(),
    messages: [],
    hasUnreadMessage: false,
  },
  {
    id: 'unit-003',
    name: 'Minalloon Unit 003',
    zone: 'Sector C-3',
    location: { x: 79.585, y: 18.668, z: -165 },
    sensors: generateMockSensors(),
    status: 'normal',
    battery: 91,
    signal: 85,
    lastUpdate: new Date(),
    messages: [],
    hasUnreadMessage: false,
  },
];
