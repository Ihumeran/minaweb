import { SensorData, SENSOR_THRESHOLDS } from '@/types/mine-system';

export function checkSensorThresholds(sensors: SensorData): {
  isAlert: boolean;
  exceededSensors: string[];
} {
  const exceededSensors: string[] = [];

  if (sensors.accelerometer > SENSOR_THRESHOLDS.accelerometer) {
    exceededSensors.push('Accelerometer');
  }
  if (sensors.vibration > SENSOR_THRESHOLDS.vibration) {
    exceededSensors.push('Vibration');
  }
  if (sensors.pressure > SENSOR_THRESHOLDS.pressure) {
    exceededSensors.push('Pressure');
  }
  if (sensors.temperature > SENSOR_THRESHOLDS.temperature) {
    exceededSensors.push('Temperature');
  }
  if (sensors.gas > SENSOR_THRESHOLDS.gas) {
    exceededSensors.push('Gas');
  }

  return {
    isAlert: exceededSensors.length >= 2,
    exceededSensors,
  };
}

export function getSensorStatus(
  value: number,
  threshold: number
): 'safe' | 'caution' | 'danger' {
  const percentage = (value / threshold) * 100;
  
  if (percentage < 80) return 'safe';
  if (percentage < 100) return 'caution';
  return 'danger';
}

export function formatSensorValue(
  sensor: keyof SensorData,
  value: number
): string {
  switch (sensor) {
    case 'accelerometer':
      return `${value.toFixed(2)} g`;
    case 'vibration':
      return `${value.toFixed(2)} RMS`;
    case 'pressure':
      return `${value.toFixed(1)} kPa`;
    case 'temperature':
      return `${value.toFixed(1)} °C`;
    case 'gas':
      return `${value.toFixed(2)} %`;
    default:
      return value.toString();
  }
}
