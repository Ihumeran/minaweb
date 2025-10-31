import { useState, useEffect } from 'react';
import { Shield, TrendingUp, Radio } from 'lucide-react';
import { MOCK_UNITS } from '@/lib/mock-data';
import { MineUnit } from '@/types/mine-system';
import { UnitCard } from '@/components/control-panel/UnitCard';
import { AlertModal } from '@/components/control-panel/AlertModal';
import { checkSensorThresholds } from '@/lib/sensor-utils';
import { useToast } from '@/hooks/use-toast';

const ControlPanel = () => {
  const [units, setUnits] = useState<MineUnit[]>(MOCK_UNITS);
  const [selectedUnit, setSelectedUnit] = useState<MineUnit | null>(null);
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [sirenPlaying, setSirenPlaying] = useState(false);
  const { toast } = useToast();

  // Monitor for alerts
  useEffect(() => {
    const interval = setInterval(() => {
      setUnits((prevUnits) =>
        prevUnits.map((unit) => {
          const { isAlert, exceededSensors } = checkSensorThresholds(unit.sensors);

          if (isAlert && unit.status === 'normal') {
            // Trigger initial alert
            setSirenPlaying(true);
            setSelectedUnit(unit);
            setAlertModalOpen(true);

            toast({
              title: 'ALERT TRIGGERED',
              description: `${unit.name} - ${exceededSensors.join(', ')}`,
              variant: 'destructive',
            });

            return {
              ...unit,
              status: 'initial-alert' as const,
              alertCause: exceededSensors,
            };
          }

          return unit;
        })
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [toast]);

  const handleConfirmRescueTime = (unitId: string, time: string) => {
    setUnits((prevUnits) =>
      prevUnits.map((unit) =>
        unit.id === unitId
          ? { ...unit, rescueETA: time }
          : unit
      )
    );

    toast({
      title: 'Rescue ETA Confirmed',
      description: `Estimated rescue time: ${time}`,
    });
  };

  const handleUnitClick = (unit: MineUnit) => {
    setSelectedUnit(unit);
    setAlertModalOpen(true);
  };

  // Calculate sector averages
  const sectorAverages = {
    accelerometer: units.reduce((sum, u) => sum + u.sensors.accelerometer, 0) / units.length,
    vibration: units.reduce((sum, u) => sum + u.sensors.vibration, 0) / units.length,
    pressure: units.reduce((sum, u) => sum + u.sensors.pressure, 0) / units.length,
    temperature: units.reduce((sum, u) => sum + u.sensors.temperature, 0) / units.length,
    gas: units.reduce((sum, u) => sum + u.sensors.gas, 0) / units.length,
  };

  return (
    <div className="min-h-screen bg-background p-6">
      {/* Header */}
      <div className="mb-8 border-b-2 border-primary pb-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-sm bg-primary/20 p-3">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="font-mono text-3xl font-bold uppercase tracking-tight text-foreground">
                Minnaweb Control Panel
              </h1>
              <p className="font-mono text-sm text-muted-foreground">
                Adriyala Mine Project, Telangana
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {sirenPlaying && (
              <div className="flex items-center gap-2 rounded-sm border-2 border-destructive bg-destructive/20 px-4 py-2 animate-pulse-alert">
                <Radio className="h-5 w-5 text-destructive" />
                <span className="font-mono text-sm font-bold uppercase text-destructive">
                  ALERT ACTIVE
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sector Averages */}
      <div className="mb-8 rounded-sm border-2 border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2 font-mono text-sm font-bold uppercase text-primary">
          <TrendingUp className="h-5 w-5" />
          Sector Average Readings
        </div>
        <div className="grid grid-cols-5 gap-4">
          {Object.entries(sectorAverages).map(([key, value]) => (
            <div key={key} className="rounded-sm border border-border bg-muted/50 p-4 text-center">
              <div className="mb-2 font-mono text-xs uppercase text-muted-foreground">{key}</div>
              <div className="font-mono text-2xl font-bold text-foreground">
                {value.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Unit Cards */}
      <div className="mb-8">
        <h2 className="mb-4 font-mono text-xl font-bold uppercase text-foreground">
          Active Units ({units.length})
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {units.map((unit) => (
            <UnitCard key={unit.id} unit={unit} onClick={() => handleUnitClick(unit)} />
          ))}
        </div>
      </div>

      {/* Alert Modal */}
      <AlertModal
        unit={selectedUnit}
        open={alertModalOpen}
        onClose={() => setAlertModalOpen(false)}
        onConfirmRescueTime={(time) =>
          selectedUnit && handleConfirmRescueTime(selectedUnit.id, time)
        }
      />

      {/* Siren Audio (hidden) */}
      {sirenPlaying && (
        <div className="fixed bottom-4 right-4 rounded-sm border-2 border-destructive bg-destructive/20 p-4">
          <div className="font-mono text-xs font-bold uppercase text-destructive">
            🔊 SIREN ACTIVE
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlPanel;
