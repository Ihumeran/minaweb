import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { MineUnit } from '@/types/mine-system';

export function useRealtimeUnits() {
  const [units, setUnits] = useState<MineUnit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial fetch
    const fetchUnits = async () => {
      const { data, error } = await supabase
        .from('unit_status')
        .select('*')
        .order('name');

      if (error) {
        console.error('Error fetching units:', error);
        return;
      }

      if (data) {
        const mappedUnits: MineUnit[] = data.map((row) => ({
          id: row.id,
          name: row.name,
          zone: row.zone,
          location: {
            x: Number(row.location_x),
            y: Number(row.location_y),
            z: row.location_z,
          },
          sensors: {
            accelerometer: Number(row.sensor_accelerometer),
            vibration: Number(row.sensor_vibration),
            pressure: Number(row.sensor_pressure),
            temperature: Number(row.sensor_temperature),
            gas: Number(row.sensor_gas),
          },
          status: row.status as MineUnit['status'],
          battery: row.battery,
          signal: row.signal,
          lastUpdate: new Date(row.last_update),
          alertCause: row.alert_cause || undefined,
          rescueETA: row.rescue_eta || undefined,
          messages: [],
          hasUnreadMessage: row.has_unread_message,
        }));

        setUnits(mappedUnits);
        setLoading(false);
      }
    };

    fetchUnits();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('unit_status_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'unit_status',
        },
        (payload) => {
          console.log('Unit status change:', payload);
          
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const row = payload.new;
            const updatedUnit: MineUnit = {
              id: row.id,
              name: row.name,
              zone: row.zone,
              location: {
                x: Number(row.location_x),
                y: Number(row.location_y),
                z: row.location_z,
              },
              sensors: {
                accelerometer: Number(row.sensor_accelerometer),
                vibration: Number(row.sensor_vibration),
                pressure: Number(row.sensor_pressure),
                temperature: Number(row.sensor_temperature),
                gas: Number(row.sensor_gas),
              },
              status: row.status as MineUnit['status'],
              battery: row.battery,
              signal: row.signal,
              lastUpdate: new Date(row.last_update),
              alertCause: row.alert_cause || undefined,
              rescueETA: row.rescue_eta || undefined,
              messages: [],
              hasUnreadMessage: row.has_unread_message,
            };

            setUnits((prevUnits) => {
              const index = prevUnits.findIndex((u) => u.id === updatedUnit.id);
              if (index >= 0) {
                const newUnits = [...prevUnits];
                newUnits[index] = updatedUnit;
                return newUnits;
              }
              return [...prevUnits, updatedUnit];
            });
          } else if (payload.eventType === 'DELETE') {
            setUnits((prevUnits) => prevUnits.filter((u) => u.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateUnitStatus = async (
    unitId: string,
    updates: Partial<{
      status: string;
      alert_cause: string[];
      rescue_eta: string;
      has_unread_message: boolean;
    }>
  ) => {
    const { error } = await supabase
      .from('unit_status')
      .update({ ...updates, last_update: new Date().toISOString() })
      .eq('id', unitId);

    if (error) {
      console.error('Error updating unit status:', error);
      throw error;
    }
  };

  return { units, loading, updateUnitStatus };
}
