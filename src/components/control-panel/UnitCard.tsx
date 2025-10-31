import { MineUnit } from '@/types/mine-system';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, Battery, Signal, MapPin } from 'lucide-react';
import { formatSensorValue, getSensorStatus } from '@/lib/sensor-utils';

interface UnitCardProps {
  unit: MineUnit;
  onClick: () => void;
}

export function UnitCard({ unit, onClick }: UnitCardProps) {
  const getStatusColor = () => {
    switch (unit.status) {
      case 'normal':
        return 'bg-alert-normal';
      case 'initial-alert':
        return 'bg-alert-danger animate-flash-red';
      case 'worker-escalation':
        return 'bg-alert-critical animate-pulse-alert';
      case 'rescued':
        return 'bg-alert-rescued';
      default:
        return 'bg-muted';
    }
  };

  return (
    <Card
      onClick={onClick}
      className="relative cursor-pointer border-2 border-border bg-card p-4 transition-all hover:border-primary hover:shadow-lg"
    >
      {/* Status Indicator */}
      <div className="absolute right-4 top-4">
        <div className={`h-4 w-4 rounded-full ${getStatusColor()}`} />
      </div>

      {/* Message Indicator */}
      {unit.hasUnreadMessage && (
        <div className="absolute right-10 top-4">
          <Mail className="h-5 w-5 animate-pulse text-warning" />
        </div>
      )}

      {/* Unit Info */}
      <div className="mb-4">
        <h3 className="font-mono text-lg font-bold text-foreground">{unit.name}</h3>
        <p className="font-mono text-sm text-muted-foreground">{unit.zone}</p>
      </div>

      {/* Location */}
      <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
        <MapPin className="h-4 w-4" />
        <span className="font-mono">
          X: {unit.location.x.toFixed(3)} Y: {unit.location.y.toFixed(3)} Z: {unit.location.z}m
        </span>
      </div>

      {/* Sensor Quick View */}
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(unit.sensors).map(([key, value]) => {
          const status = getSensorStatus(
            value,
            {
              accelerometer: 3.5,
              vibration: 10.0,
              pressure: 120.0,
              temperature: 45.0,
              gas: 1.5,
            }[key as keyof typeof unit.sensors]
          );

          return (
            <div key={key} className="rounded-sm border border-border bg-muted/50 p-2">
              <div className="mb-1 font-mono text-xs uppercase text-muted-foreground">
                {key}
              </div>
              <div
                className={`font-mono text-sm font-bold ${
                  status === 'safe'
                    ? 'text-sensor-safe'
                    : status === 'caution'
                    ? 'text-sensor-caution'
                    : 'text-sensor-danger'
                }`}
              >
                {formatSensorValue(key as keyof typeof unit.sensors, value)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Battery and Signal */}
      <div className="mt-4 flex items-center gap-4 border-t border-border pt-3">
        <div className="flex items-center gap-2">
          <Battery className="h-4 w-4 text-muted-foreground" />
          <span className="font-mono text-xs text-muted-foreground">{unit.battery}%</span>
        </div>
        <div className="flex items-center gap-2">
          <Signal className="h-4 w-4 text-muted-foreground" />
          <span className="font-mono text-xs text-muted-foreground">{unit.signal}%</span>
        </div>
      </div>

      {/* Alert Cause */}
      {unit.alertCause && unit.alertCause.length > 0 && (
        <div className="mt-3 rounded-sm border border-destructive bg-destructive/10 p-2">
          <div className="font-mono text-xs font-bold uppercase text-destructive">
            Alert: {unit.alertCause.join(', ')}
          </div>
        </div>
      )}

      {/* Rescue ETA */}
      {unit.rescueETA && (
        <div className="mt-2">
          <Badge className="bg-success font-mono text-xs">ETA: {unit.rescueETA}</Badge>
        </div>
      )}
    </Card>
  );
}
