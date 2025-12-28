import { useEffect, useRef } from 'react';
import EventSource from 'eventsource';
import { useStore } from '../store.js';
import type { SSEEvent, OpenCodeSession, OpenCodeMessage } from '../types.js';

export function useSSE(url: string) {
  const eventSourceRef = useRef<EventSource | null>(null);
  
  const setConnected = useStore((s) => s.setConnected);
  const addSession = useStore((s) => s.addSession);
  const updateSession = useStore((s) => s.updateSession);
  const addMessage = useStore((s) => s.addMessage);
  
  useEffect(() => {
    const streamUrl = `${url}/stream`;
    
    try {
      const es = new EventSource(streamUrl);
      eventSourceRef.current = es;
      
      es.onopen = () => {
        console.log('SSE connection opened');
        setConnected(true);
      };
      
      es.onmessage = (event) => {
        try {
          const data: SSEEvent = JSON.parse(event.data);
          
          switch (data.type) {
            case 'session.created':
              if (data.properties.session) {
                addSession(data.properties.session);
              }
              break;
              
            case 'session.updated':
              if (data.properties.session) {
                const session = data.properties.session;
                updateSession(session.id, session);
              }
              break;
              
            case 'message.created':
            case 'message.updated':
              if (data.properties.message) {
                addMessage(data.properties.message);
                // Update session message count
                const message = data.properties.message;
                const sessionId = message.sessionId;
                updateSession(sessionId, {
                  messageCount: useStore.getState().messages.filter((m) => m.sessionId === sessionId).length,
                });
              }
              break;
          }
        } catch (err) {
          console.error('Error parsing SSE event:', err);
        }
      };
      
      es.onerror = (err) => {
        console.error('SSE connection error:', err);
        setConnected(false);
      };
      
      return () => {
        es.close();
        setConnected(false);
      };
    } catch (err) {
      console.error('Error creating EventSource:', err);
      setConnected(false);
      return () => {};
    }
  }, [url, setConnected, addSession, updateSession, addMessage]);
  
  const connected = useStore((s) => s.connected);
  return { connected };
}

// Fetch sessions from OpenCode
export async function fetchSessions(url: string): Promise<OpenCodeSession[]> {
  try {
    const response = await fetch(`${url}/session`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json() as { sessions?: OpenCodeSession[] };
    return data.sessions || [];
  } catch (err) {
    console.error('Error fetching sessions:', err);
    return [];
  }
}

// Fetch messages for a session
export async function fetchMessages(url: string, sessionId: string): Promise<OpenCodeMessage[]> {
  try {
    const response = await fetch(`${url}/session/${sessionId}/message`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json() as { messages?: OpenCodeMessage[] };
    return data.messages || [];
  } catch (err) {
    console.error('Error fetching messages:', err);
    return [];
  }
}

