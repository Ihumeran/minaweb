import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MineUnit } from '@/types/mine-system';

interface MapViewProps {
  units: MineUnit[];
  onUnitClick: (unit: MineUnit) => void;
}

// Mapbox public token
mapboxgl.accessToken = 'pk.eyJ1Ijoi.c3RhcjRmcmk9pZCI.sImEiO.iJja3pMjNNZnAzcGQ3Mm9vMTdkMDVneGd5In0.JNouDdGA-nuHFqrCvqYUGA';

export function MapView({ units, onUnitClick }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<{ [key: string]: mapboxgl.Marker }>({});

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Initialize map centered on Telangana mine coordinates
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [79.5833, 18.6667], // Telangana coordinates
      zoom: 15,
      pitch: 45,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    return () => {
      map.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (!map.current) return;

    // Remove old markers
    Object.values(markersRef.current).forEach(marker => marker.remove());
    markersRef.current = {};

    // Add markers for each unit
    units.forEach(unit => {
      const el = document.createElement('div');
      el.className = 'custom-marker';
      el.style.width = '24px';
      el.style.height = '24px';
      el.style.borderRadius = '50%';
      el.style.cursor = 'pointer';
      el.style.border = '3px solid';
      
      // Set marker color based on status
      if (unit.status === 'initial-alert') {
        el.style.backgroundColor = 'hsl(var(--destructive))';
        el.style.borderColor = 'hsl(var(--destructive))';
        el.style.animation = 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite';
      } else if (unit.status === 'worker-escalation') {
        el.style.backgroundColor = 'hsl(var(--destructive))';
        el.style.borderColor = 'hsl(var(--destructive))';
        el.style.boxShadow = '0 0 20px hsl(var(--destructive))';
      } else if (unit.status === 'rescued') {
        el.style.backgroundColor = 'hsl(var(--success))';
        el.style.borderColor = 'hsl(var(--success))';
      } else {
        el.style.backgroundColor = 'hsl(var(--success))';
        el.style.borderColor = 'hsl(0 0% 50%)';
      }

      const marker = new mapboxgl.Marker(el)
        .setLngLat([unit.location.x, unit.location.y])
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div style="color: hsl(var(--foreground)); font-family: monospace; padding: 8px;">
                <strong>${unit.name}</strong><br/>
                <span style="color: hsl(var(--muted-foreground));">${unit.zone}</span><br/>
                <span style="color: hsl(var(--primary));">Status: ${unit.status.toUpperCase()}</span>
              </div>
            `)
        )
        .addTo(map.current!);

      el.addEventListener('click', () => {
        onUnitClick(unit);
      });

      markersRef.current[unit.id] = marker;
    });
  }, [units, onUnitClick]);

  return (
    <div className="relative h-full w-full rounded-sm border-2 border-border overflow-hidden">
      <div ref={mapContainer} className="absolute inset-0" />
      <div className="absolute top-4 left-4 bg-card/95 border-2 border-border rounded-sm p-3 backdrop-blur-sm">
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
