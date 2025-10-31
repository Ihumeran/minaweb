-- Create messages table for bidirectional communication
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  unit_id TEXT NOT NULL,
  from_type TEXT NOT NULL CHECK (from_type IN ('worker', 'control')),
  message_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create unit_status table for real-time status updates
CREATE TABLE public.unit_status (
  id TEXT NOT NULL PRIMARY KEY,
  name TEXT NOT NULL,
  zone TEXT NOT NULL,
  location_x DECIMAL NOT NULL,
  location_y DECIMAL NOT NULL,
  location_z INTEGER NOT NULL,
  sensor_accelerometer DECIMAL NOT NULL,
  sensor_vibration DECIMAL NOT NULL,
  sensor_pressure DECIMAL NOT NULL,
  sensor_temperature DECIMAL NOT NULL,
  sensor_gas DECIMAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('normal', 'initial-alert', 'worker-escalation', 'rescued')),
  battery INTEGER NOT NULL,
  signal INTEGER NOT NULL,
  alert_cause TEXT[],
  rescue_eta TEXT,
  has_unread_message BOOLEAN NOT NULL DEFAULT false,
  last_update TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.unit_status ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (no authentication required for this safety system)
CREATE POLICY "Anyone can view messages"
  ON public.messages FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert messages"
  ON public.messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view unit status"
  ON public.unit_status FOR SELECT
  USING (true);

CREATE POLICY "Anyone can update unit status"
  ON public.unit_status FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can insert unit status"
  ON public.unit_status FOR INSERT
  WITH CHECK (true);

-- Enable realtime for both tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.unit_status;

-- Insert initial unit data
INSERT INTO public.unit_status (id, name, zone, location_x, location_y, location_z, sensor_accelerometer, sensor_vibration, sensor_pressure, sensor_temperature, sensor_gas, status, battery, signal)
VALUES
  ('unit-001', 'Minalloon Unit 001', 'Sector A-1', 79.583, 18.666, -120, 1.5, 5.2, 105.0, 28.5, 0.7, 'normal', 85, 92),
  ('unit-002', 'Minalloon Unit 002', 'Sector B-2', 79.584, 18.667, -145, 1.8, 6.1, 108.0, 30.2, 0.8, 'normal', 72, 78),
  ('unit-003', 'Minalloon Unit 003', 'Sector C-3', 79.585, 18.668, -165, 2.1, 7.3, 110.5, 32.1, 0.9, 'normal', 91, 85);
