import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MineUnit } from '@/types/mine-system';

interface MapViewProps {
  units: MineUnit[];
  onUnitClick: (unit: MineUnit) => void;
}

// Mapbox token
mapboxgl.accessToken = 'pk.eyJ1IjoiYWltYXN0ZXIiLCJhIjoiY21oZnY0bnQwMDloejJrczM5c3Fva28xaiJ9.81M4ZH4ALkx8Pz34bdAXvQ';

export function MapView({ units, onUnitClick }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const popupRef = useRef<mapboxgl.Popup | null>(null);

  const getMarkerColor = (unit: MineUnit) => {
    // Minalloon units are always blue
    if (unit.id.startsWith('minalloon-')) {
      return '#3b82f6'; // blue
    }
    
    // Other units follow status-based coloring
    if (unit.status === 'initial-alert' || unit.status === 'worker-escalation') {
      return '#ef4444'; // red
    } else if (unit.status === 'rescued') {
      return '#22c55e'; // green
    }
    return '#22c55e'; // green default (normal status)
  };

  useEffect(() => {
    if (!mapContainer.current) return;

    // Initialize map
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/standard-satellite',
      center: [-112.1658, 40.5283], // Bingham Canyon Mine center
      zoom: 15.5,
      pitch: 45,
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Add permanent mine location label at center
    map.current.on('load', () => {
      // Add a larger marker at the main mine location
      const mainLocationEl = document.createElement('div');
      mainLocationEl.style.width = '40px';
      mainLocationEl.style.height = '40px';
      mainLocationEl.style.borderRadius = '50%';
      mainLocationEl.style.backgroundColor = 'rgba(14, 165, 233, 0.3)';
      mainLocationEl.style.border = '3px solid #0ea5e9';
      mainLocationEl.style.boxShadow = '0 0 30px rgba(14, 165, 233, 0.6)';
      
      new mapboxgl.Marker(mainLocationEl)
        .setLngLat([-112.1658, 40.5283])
        .addTo(map.current!);

      const mineLabel = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false,
        className: 'mine-location-label',
        offset: [0, -40]
      })
        .setLngLat([-112.1658, 40.5283])
        .setHTML(`
          <div style="
            font-family: monospace; 
            font-size: 16px; 
            font-weight: bold; 
            color: #fff; 
            background: rgba(14, 165, 233, 0.95);
            padding: 10px 16px;
            border-radius: 6px;
            border: 2px solid #0ea5e9;
            text-align: center;
            white-space: nowrap;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
          ">
            📍 BINGHAM CANYON MINE
          </div>
        `)
        .addTo(map.current!);
    });

    return () => {
      map.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add markers for each unit
    units.forEach((unit) => {
      const el = document.createElement('div');
      el.className = 'cursor-pointer transition-all';
      
      const color = getMarkerColor(unit);
      
      // Create marker with status-based styling
      el.style.width = '28px';
      el.style.height = '28px';
      el.style.borderRadius = '50%';
      el.style.backgroundColor = color;
      el.style.border = `4px solid ${color}`;
      el.style.boxShadow = `0 0 15px ${color}`;
      
      if (unit.status === 'initial-alert') {
        el.style.animation = 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite';
        el.style.boxShadow = `0 0 25px ${color}`;
      }
      if (unit.status === 'worker-escalation') {
        el.style.boxShadow = `0 0 30px ${color}`;
        el.style.border = `5px solid ${color}`;
      }

      const marker = new mapboxgl.Marker(el)
        .setLngLat([unit.location.x, unit.location.y])
        .addTo(map.current!);

      el.addEventListener('click', () => {
        onUnitClick(unit);
        
        // Remove existing popup
        if (popupRef.current) {
          popupRef.current.remove();
        }

        // Status badge color
        let statusColor = '#22c55e'; // green for normal/rescued
        if (unit.status === 'initial-alert' || unit.status === 'worker-escalation') {
          statusColor = '#ef4444'; // red for alerts
        }

        // Create new popup
        const popupContent = `
          <div style="font-family: monospace; font-size: 13px; padding: 10px;">
            <strong style="font-size: 14px;">${unit.name}</strong><br/>
            <span style="color: #888;">${unit.zone}</span><br/>
            <div style="
              margin-top: 6px; 
              padding: 4px 8px; 
              background: ${statusColor}; 
              color: white; 
              border-radius: 4px; 
              display: inline-block;
              font-weight: bold;
              text-transform: uppercase;
              font-size: 11px;
            ">
              ${unit.status === 'initial-alert' ? '🚨 EMERGENCY' : unit.status === 'rescued' ? '✓ RESCUED' : '✓ NORMAL'}
            </div>
          </div>
        `;

        popupRef.current = new mapboxgl.Popup({ offset: 25 })
          .setLngLat([unit.location.x, unit.location.y])
          .setHTML(popupContent)
          .addTo(map.current!);
      });

      markersRef.current.push(marker);
    });
  }, [units, onUnitClick]);

  return (
    <div className="relative h-full w-full rounded-sm border-2 border-border overflow-hidden">
      <div ref={mapContainer} className="w-full h-full" />
      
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
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500 border-2 border-blue-500" />
            <span className="text-muted-foreground">Minalloon Unit</span>
          </div>
        </div>
      </div>
    </div>
  );
}
