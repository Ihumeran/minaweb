import { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, InfoWindow } from '@vis.gl/react-google-maps';
import { MineUnit } from '@/types/mine-system';

interface MapViewProps {
  units: MineUnit[];
  onUnitClick: (unit: MineUnit) => void;
}

// Add your Google Maps API key here
const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY';

export function MapView({ units, onUnitClick }: MapViewProps) {
  const [selectedUnit, setSelectedUnit] = useState<MineUnit | null>(null);

  const getMarkerColor = (unit: MineUnit) => {
    if (unit.status === 'initial-alert' || unit.status === 'worker-escalation') {
      return '#ef4444'; // red
    } else if (unit.status === 'rescued') {
      return '#22c55e'; // green
    }
    return '#22c55e'; // green default
  };

  const handleMarkerClick = (unit: MineUnit) => {
    setSelectedUnit(unit);
    onUnitClick(unit);
  };

  return (
    <div className="relative h-full w-full rounded-sm border-2 border-border overflow-hidden">
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
        <Map
          defaultCenter={{ lat: 40.5283, lng: -112.1658 }}
          defaultZoom={17}
          mapId="mine-control-map"
          className="w-full h-full"
        >
          {units.map((unit) => (
            <AdvancedMarker
              key={unit.id}
              position={{ lat: unit.location.y, lng: unit.location.x }}
              onClick={() => handleMarkerClick(unit)}
            >
              <div
                className="w-6 h-6 rounded-full cursor-pointer border-3 transition-all"
                style={{
                  backgroundColor: getMarkerColor(unit),
                  borderColor: getMarkerColor(unit),
                  animation: unit.status === 'initial-alert' ? 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' : 'none',
                  boxShadow: unit.status === 'worker-escalation' ? `0 0 20px ${getMarkerColor(unit)}` : 'none',
                }}
              />
            </AdvancedMarker>
          ))}

          {selectedUnit && (
            <InfoWindow
              position={{ lat: selectedUnit.location.y, lng: selectedUnit.location.x }}
              onCloseClick={() => setSelectedUnit(null)}
            >
              <div className="font-mono text-xs p-2">
                <strong>{selectedUnit.name}</strong><br/>
                <span className="text-muted-foreground">{selectedUnit.zone}</span><br/>
                <span className="text-primary">Status: {selectedUnit.status.toUpperCase()}</span>
              </div>
            </InfoWindow>
          )}
        </Map>
      </APIProvider>
      
      <div className="absolute top-4 left-4 bg-card/95 border-2 border-border rounded-sm p-3 backdrop-blur-sm z-10">
        <div className="font-mono text-xs font-bold uppercase text-primary mb-2">
          Mine Map Legend
        </div>
        <div className="space-y-1 font-mono text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-success border-2 border-chart-2" />
            <span className="text-muted-foreground">Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-destructive border-2 border-destructive animate-pulse" />
            <span className="text-muted-foreground">Initial Alert</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-destructive border-2 border-destructive shadow-glow" />
            <span className="text-muted-foreground">Escalation</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-success border-2 border-success" />
            <span className="text-muted-foreground">Rescued</span>
          </div>
        </div>
      </div>
    </div>
  );
}
