import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MineUnit } from '@/types/mine-system';
import { formatSensorValue } from '@/lib/sensor-utils';
import { MapPin, MessageCircle, Send } from 'lucide-react';
import { useRealtimeMessages } from '@/hooks/useRealtimeMessages';
import { useState, useEffect, useRef } from 'react';

interface UnitDetailModalProps {
  unit: MineUnit | null;
  open: boolean;
  onClose: () => void;
}

export function UnitDetailModal({ unit, open, onClose }: UnitDetailModalProps) {
  const { messages, sendMessage } = useRealtimeMessages(unit?.id || '');
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (!unit) return null;

  const handleSendMessage = async () => {
    if (newMessage.trim()) {
      try {
        await sendMessage('control', newMessage);
        setNewMessage('');
      } catch (error) {
        console.error('Error sending message:', error);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto border-2 border-border bg-card">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-sm bg-primary/20 p-3">
              <MessageCircle className="h-8 w-8 text-primary" />
            </div>
            <div>
              <DialogTitle className="font-mono text-2xl font-bold uppercase text-foreground">
                Unit Information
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
            <div className="font-mono text-base text-foreground">
              X: {unit.location.x.toFixed(6)}° | Y: {unit.location.y.toFixed(6)}° | Z:{' '}
              {unit.location.z}m
            </div>
          </div>

          {/* Sensor Readings */}
          <div className="rounded-sm border-2 border-border bg-card p-4">
            <div className="mb-3 font-mono text-sm font-bold uppercase text-foreground">
              Current Sensor Readings
            </div>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(unit.sensors).map(([key, value]) => (
                <div key={key} className="rounded-sm border border-border bg-muted/50 p-3">
                  <div className="mb-1 font-mono text-xs uppercase text-muted-foreground">
                    {key}
                  </div>
                  <div className="font-mono text-lg font-bold text-foreground">
                    {formatSensorValue(key as keyof typeof unit.sensors, value)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Communication Log */}
          <div className="rounded-sm border-2 border-border bg-card p-4">
            <div className="mb-3 font-mono text-sm font-bold uppercase text-foreground">
              Communication Log
            </div>
            <ScrollArea className="h-64 rounded-sm border border-border bg-muted/50 p-4" ref={scrollRef}>
              {messages.length === 0 ? (
                <div className="font-mono text-sm text-muted-foreground">
                  No messages yet. Send a message to the worker.
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-sm p-3 ${
                        msg.from === 'control'
                          ? 'ml-8 border border-primary bg-primary/10'
                          : 'mr-8 border border-border bg-card'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span className="font-mono text-xs font-bold uppercase text-primary">
                          {msg.from === 'control' ? 'Control Panel' : 'Worker'}
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {msg.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="font-mono text-sm text-foreground">{msg.text}</div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
            <div className="mt-3 flex gap-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type message to worker..."
                className="border-border bg-input font-mono text-foreground"
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <Button
                onClick={handleSendMessage}
                className="bg-primary font-mono font-bold text-primary-foreground hover:bg-primary/90"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Status Info */}
          {unit.rescueETA && (
            <div className="rounded-sm border-2 border-success bg-success/10 p-4">
              <div className="font-mono text-sm font-bold uppercase text-success">
                Rescue ETA: {unit.rescueETA}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
