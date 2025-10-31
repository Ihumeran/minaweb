import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { MineUnit } from '@/types/mine-system';
import { formatSensorValue } from '@/lib/sensor-utils';
import { AlertTriangle, MapPin, Clock } from 'lucide-react';

interface AlertModalProps {
  unit: MineUnit | null;
  open: boolean;
  onClose: () => void;
  onConfirmRescueTime: (time: string) => void;
}

export function AlertModal({ unit, open, onClose, onConfirmRescueTime }: AlertModalProps) {
  if (!unit) return null;

  const rescueTimes = ['1 Hour', '2 Hours', '3 Hours', '4 Hours'];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl border-2 border-destructive bg-card">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-destructive/20 p-3">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
            <div>
              <DialogTitle className="font-mono text-2xl font-bold uppercase text-destructive">
                {unit.status === 'worker-escalation' ? 'CRITICAL ALERT' : 'ALERT TRIGGERED'}
              </DialogTitle>
              <DialogDescription className="font-mono text-sm text-muted-foreground">
                {unit.name} - {unit.zone}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Location */}
          <div className="rounded-sm border-2 border-border bg-muted p-4">
            <div className="mb-2 flex items-center gap-2 font-mono text-sm font-bold uppercase text-primary">
              <MapPin className="h-5 w-5" />
              Location Coordinates
            </div>
            <div className="font-mono text-lg text-foreground">
              X: {unit.location.x.toFixed(6)}° | Y: {unit.location.y.toFixed(6)}° | Z:{' '}
              {unit.location.z}m
            </div>
          </div>

          {/* Alert Cause */}
          {unit.alertCause && unit.alertCause.length > 0 && (
            <div className="rounded-sm border-2 border-destructive bg-destructive/10 p-4">
              <div className="mb-2 font-mono text-sm font-bold uppercase text-destructive">
                Alert Cause
              </div>
              <div className="font-mono text-base text-destructive">
                {unit.alertCause.join(' + ')} EXCEEDED THRESHOLD
              </div>
            </div>
          )}

          {/* Sensor Readings */}
          <div className="rounded-sm border-2 border-border bg-card p-4">
            <div className="mb-3 font-mono text-sm font-bold uppercase text-foreground">
              Current Sensor Readings
            </div>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(unit.sensors).map(([key, value]) => (
                <div key={key} className="rounded-sm border border-border bg-muted/50 p-3">
                  <div className="mb-1 font-mono text-xs uppercase text-muted-foreground">
                    {key}
                  </div>
                  <div className="font-mono text-xl font-bold text-foreground">
                    {formatSensorValue(key as keyof typeof unit.sensors, value)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rescue Time Confirmation */}
          {!unit.rescueETA && (
            <div className="rounded-sm border-2 border-primary bg-primary/10 p-4">
              <div className="mb-3 flex items-center gap-2 font-mono text-sm font-bold uppercase text-primary">
                <Clock className="h-5 w-5" />
                Confirm Rescue Time
              </div>
              <div className="grid grid-cols-4 gap-2">
                {rescueTimes.map((time) => (
                  <Button
                    key={time}
                    onClick={() => {
                      onConfirmRescueTime(time);
                      onClose();
                    }}
                    className="bg-primary font-mono text-sm font-bold text-primary-foreground hover:bg-primary/90"
                  >
                    {time}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {unit.rescueETA && (
            <div className="rounded-sm border-2 border-success bg-success/10 p-4">
              <div className="font-mono text-sm font-bold uppercase text-success">
                Rescue ETA Confirmed: {unit.rescueETA}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
