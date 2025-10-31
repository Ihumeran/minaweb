import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { MineUnit } from '@/types/mine-system';
import { formatSensorValue, getSensorStatus } from '@/lib/sensor-utils';
import { AlertTriangle, Battery, Signal, Send, MessageCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRealtimeUnits } from '@/hooks/useRealtimeUnits';
import { useRealtimeMessages } from '@/hooks/useRealtimeMessages';
import { supabase } from '@/integrations/supabase/client';

const WorkerScreen = () => {
  const { unitId } = useParams();
  const { units, loading, updateUnitStatus } = useRealtimeUnits();
  const unit = units.find((u) => u.id === unitId) || null;
  const { messages: dbMessages, sendMessage: sendDbMessage } = useRealtimeMessages(unitId || '');
  const [message, setMessage] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ from: string; text: string }>>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const { toast } = useToast();

  const handleSendMessage = async () => {
    if (message.trim() && unitId) {
      try {
        await sendDbMessage('worker', message);
        toast({
          title: 'Message Sent',
          description: 'Your message has been sent to the Control Panel',
        });
        setMessage('');
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to send message',
          variant: 'destructive',
        });
      }
    }
  };

  const handleAIChatSend = async () => {
    if (!chatInput.trim() || !unitId) return;

    const userMessage = chatInput;
    setChatInput('');
    setChatMessages((prev) => [...prev, { from: 'You', text: userMessage }]);
    setChatLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('worker-ai-chat', {
        body: {
          message: userMessage,
          conversationHistory: chatMessages.map((m) => ({
            role: m.from === 'You' ? 'user' : 'assistant',
            content: m.text,
          })),
        },
      });

      if (error) throw error;

      setChatMessages((prev) => [...prev, { from: 'AI Assistant', text: data.message }]);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to get AI response',
        variant: 'destructive',
      });
    } finally {
      setChatLoading(false);
    }
  };

  const handleEmergency = async () => {
    if (!unitId) return;

    try {
      await updateUnitStatus(unitId, {
        status: 'worker-escalation',
      });

      toast({
        title: 'EMERGENCY ALERT TRIGGERED',
        description: 'Medical emergency escalation sent to Control Panel',
        variant: 'destructive',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to trigger emergency alert',
        variant: 'destructive',
      });
    }
  };

  const handleRescued = async () => {
    if (!unitId) return;

    try {
      await updateUnitStatus(unitId, {
        status: 'rescued',
      });

      toast({
        title: 'RESCUE CONFIRMED',
        description: 'Alert has been resolved',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to confirm rescue',
        variant: 'destructive',
      });
    }
  };

  if (loading || !unit) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-worker-bg">
        <div className="font-mono text-2xl text-worker-text">Loading Unit Data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-worker-bg p-6">
      {/* Header */}
      <div className="mb-8 border-b-2 border-worker-text pb-4">
        <h1 className="mb-2 font-mono text-3xl font-bold uppercase text-worker-text">
          {unit.name}
        </h1>
        <p className="font-mono text-lg text-worker-data">{unit.zone}</p>
        
        {/* Battery and Signal */}
        <div className="mt-4 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Battery className="h-6 w-6 text-worker-text" />
            <span className="font-mono text-xl text-worker-data">{unit.battery}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Signal className="h-6 w-6 text-worker-text" />
            <span className="font-mono text-xl text-worker-data">{unit.signal}%</span>
          </div>
        </div>
      </div>

      {/* Rescue ETA */}
      {unit.rescueETA && (
        <div className="mb-8 rounded-sm border-4 border-worker-safe bg-worker-safe/10 p-8 text-center">
          <div className="mb-2 font-mono text-sm uppercase text-worker-safe">Rescue ETA</div>
          <div className="font-mono text-6xl font-bold text-worker-safe">{unit.rescueETA}</div>
        </div>
      )}

      {/* Sensor Readings */}
      <div className="mb-8">
        <h2 className="mb-4 font-mono text-2xl font-bold uppercase text-worker-text">
          Sensor Readings
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Object.entries(unit.sensors).map(([key, value]) => {
            const threshold = {
              accelerometer: 3.5,
              vibration: 10.0,
              pressure: 120.0,
              temperature: 45.0,
              gas: 1.5,
            }[key as keyof typeof unit.sensors];
            
            const status = getSensorStatus(value, threshold);
            const colorClass =
              status === 'safe'
                ? 'text-worker-text'
                : status === 'caution'
                ? 'text-worker-warning'
                : 'text-worker-danger';

            return (
              <Card key={key} className="border-2 border-worker-text bg-worker-bg p-6">
                <div className="mb-2 font-mono text-sm uppercase text-worker-data">{key}</div>
                <div className={`font-mono text-4xl font-bold ${colorClass}`}>
                  {formatSensorValue(key as keyof typeof unit.sensors, value)}
                </div>
                {status === 'danger' && (
                  <div className="mt-2 flex items-center gap-2 text-worker-danger">
                    <AlertTriangle className="h-5 w-5" />
                    <span className="font-mono text-xs font-bold uppercase">THRESHOLD EXCEEDED</span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Communication */}
      <div className="mb-8">
        <h2 className="mb-4 font-mono text-2xl font-bold uppercase text-worker-text">
          Communication
        </h2>

        {/* Messages from Control Panel */}
        {dbMessages.filter((m) => m.from === 'control').length > 0 && (
          <div className="mb-4 rounded-sm border-2 border-worker-text bg-worker-bg p-4">
            <div className="mb-3 flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-worker-text" />
              <span className="font-mono text-sm uppercase text-worker-data">
                Messages from Control Panel
              </span>
            </div>
            <div className="space-y-2">
              {dbMessages
                .filter((m) => m.from === 'control')
                .map((msg) => (
                  <div key={msg.id} className="rounded-sm border border-worker-text bg-black p-3">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-mono text-xs font-bold uppercase text-worker-data">
                        Control Panel
                      </span>
                      <span className="font-mono text-xs text-worker-text/70">
                        {msg.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="font-mono text-sm text-worker-text">{msg.text}</div>
                  </div>
                ))}
            </div>
          </div>
        )}
        
        <div className="mb-4 rounded-sm border-2 border-worker-text bg-worker-bg p-4">
          <div className="mb-3 flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-worker-text" />
            <span className="font-mono text-sm uppercase text-worker-data">Send Message to Control Panel</span>
          </div>
          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              className="border-2 border-worker-text bg-black font-mono text-worker-text placeholder:text-worker-text/50"
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <Button
              onClick={handleSendMessage}
              className="bg-worker-text font-mono font-bold text-black hover:bg-worker-data"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <Button
          onClick={() => setChatOpen(!chatOpen)}
          className="w-full border-2 border-worker-text bg-transparent font-mono font-bold text-worker-text hover:bg-worker-text/10"
        >
          {chatOpen ? 'Close' : 'Open'} AI Support Chat
        </Button>

        {chatOpen && (
          <Card className="mt-4 border-2 border-worker-text bg-worker-bg p-6">
            <div className="mb-4 font-mono text-sm uppercase text-worker-data">
              AI Assistant - First Aid & Safety Guidance
            </div>
            <div className="mb-4 h-64 overflow-y-auto rounded-sm border border-worker-text bg-black p-4">
              {chatMessages.length === 0 ? (
                <div className="font-mono text-sm text-worker-text/70">
                  Ask me anything about safety procedures, first aid, or equipment instructions...
                </div>
              ) : (
                chatMessages.map((msg, idx) => (
                  <div key={idx} className="mb-3 font-mono text-sm">
                    <span className="font-bold text-worker-data">{msg.from}:</span>{' '}
                    <span className="text-worker-text">{msg.text}</span>
                  </div>
                ))
              )}
              {chatLoading && (
                <div className="flex items-center gap-2 font-mono text-sm text-worker-data">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>AI thinking...</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask the AI assistant..."
                className="border-2 border-worker-text bg-black font-mono text-worker-text placeholder:text-worker-text/50"
                onKeyDown={(e) => e.key === 'Enter' && handleAIChatSend()}
                disabled={chatLoading}
              />
              <Button
                onClick={handleAIChatSend}
                disabled={chatLoading}
                className="bg-worker-text font-mono font-bold text-black hover:bg-worker-data"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* Critical Action Buttons */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Button
          onClick={handleEmergency}
          className="h-32 border-4 border-worker-danger bg-worker-danger font-mono text-2xl font-bold uppercase text-black hover:bg-worker-danger/90"
        >
          <div className="flex flex-col items-center gap-2">
            <AlertTriangle className="h-12 w-12" />
            <span>Medical Emergency / Escalate</span>
          </div>
        </Button>

        <Button
          onClick={handleRescued}
          className="h-32 border-4 border-worker-safe bg-worker-safe font-mono text-2xl font-bold uppercase text-black hover:bg-worker-safe/90"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="text-4xl">✓</div>
            <span>I Am Rescued</span>
          </div>
        </Button>
      </div>
    </div>
  );
};

export default WorkerScreen;
