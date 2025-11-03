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
    name: 'Bingham Canyon Mine Main',
    zone: 'Main Pit',
    location: { x: -112.1620, y: 40.5280, z: -120 },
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
    name: 'Unit 2',
    zone: 'North Sector',
    location: { x: -112.1605, y: 40.5265, z: -145 },
    sensors: generateMockSensors(true),
    status: 'initial-alert',
    battery: 72,
    signal: 78,
    lastUpdate: new Date(),
    messages: [],
    hasUnreadMessage: false,
    alertCause: ['High Vibration', 'Temperature Alert'],
  },
  {
    id: 'unit-003',
    name: 'Unit 3',
    zone: 'South Sector',
    location: { x: -112.1650, y: 40.5300, z: -165 },
    sensors: generateMockSensors(),
    status: 'rescued',
    battery: 91,
    signal: 85,
    lastUpdate: new Date(),
    messages: [],
    hasUnreadMessage: false,
    rescueETA: '15 minutes',
  },
  {
    id: 'minalloon-001',
    name: 'Minalloon Unit 1',
    zone: 'West Perimeter',
    location: { x: -112.1690, y: 40.5275, z: -130 },
    sensors: generateMockSensors(),
    status: 'normal',
    battery: 88,
    signal: 84,
    lastUpdate: new Date(),
    messages: [],
    hasUnreadMessage: false,
  },
  {
    id: 'minalloon-002',
    name: 'Minalloon Unit 2',
    zone: 'North Perimeter',
    location: { x: -112.1645, y: 40.5310, z: -110 },
    sensors: generateMockSensors(),
    status: 'normal',
    battery: 94,
    signal: 89,
    lastUpdate: new Date(),
    messages: [],
    hasUnreadMessage: false,
  },
  {
    id: 'minalloon-003',
    name: 'Minalloon Unit 3',
    zone: 'Southwest Perimeter',
    location: { x: -112.1670, y: 40.5255, z: -155 },
    sensors: generateMockSensors(),
    status: 'normal',
    battery: 79,
    signal: 81,
    lastUpdate: new Date(),
    messages: [],
    hasUnreadMessage: false,
  },
];
