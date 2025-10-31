import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Message } from '@/types/mine-system';

export function useRealtimeMessages(unitId: string) {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    // Initial fetch
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('unit_id', unitId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error);
        return;
      }

      if (data) {
        const mappedMessages: Message[] = data.map((row) => ({
          id: row.id,
          from: row.from_type as 'worker' | 'control',
          text: row.message_text,
          timestamp: new Date(row.created_at),
        }));

        setMessages(mappedMessages);
      }
    };

    fetchMessages();

    // Subscribe to realtime changes
    const channel = supabase
      .channel(`messages_${unitId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `unit_id=eq.${unitId}`,
        },
        (payload) => {
          console.log('New message:', payload);
          const row = payload.new;
          const newMessage: Message = {
            id: row.id,
            from: row.from_type as 'worker' | 'control',
            text: row.message_text,
            timestamp: new Date(row.created_at),
          };
          setMessages((prev) => [...prev, newMessage]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [unitId]);

  const sendMessage = async (from: 'worker' | 'control', text: string) => {
    const { error } = await supabase.from('messages').insert({
      unit_id: unitId,
      from_type: from,
      message_text: text,
    });

    if (error) {
      console.error('Error sending message:', error);
      throw error;
    }

    // Update unit's unread message flag
    if (from === 'worker') {
      await supabase
        .from('unit_status')
        .update({ has_unread_message: true })
        .eq('id', unitId);
    }
  };

  return { messages, sendMessage };
}
