import { useEffect, useMemo, useState } from 'react';
import { EventSource as EventSourcePolyfill } from 'eventsource';
import { useStore } from '../store.js';
import type { OpenCodeMessage, OpenCodeSession } from '../types.js';

type AnyEventSource = typeof globalThis.EventSource;

function getEventSourceCtor(): AnyEventSource {
  // Node 20+ may provide global EventSource; otherwise fall back to the `eventsource` package.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (globalThis as any).EventSource ?? (EventSourcePolyfill as unknown as AnyEventSource);
}

type StreamEventPayload = {
  type?: string;
  properties?: Record<string, unknown>;
};

function asSession(x: unknown): OpenCodeSession | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  if (typeof o['id'] !== 'string') return null;
  return {
    id: o['id'],
    title: typeof o['title'] === 'string' ? o['title'] : o['id'],
    status: o['status'] === 'running' || o['status'] === 'error' ? o['status'] : 'idle',
    messageCount: typeof o['messageCount'] === 'number' ? o['messageCount'] : 0,
  };
}

function asMessage(x: unknown): OpenCodeMessage | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  if (typeof o['id'] !== 'string') return null;
  if (typeof o['content'] !== 'string') return null;
  const role =
    o['role'] === 'assistant' || o['role'] === 'system' || o['role'] === 'tool' ? o['role'] : 'user';
  const createdAt = typeof o['createdAt'] === 'string' ? o['createdAt'] : undefined;
  return {
    id: o['id'],
    role,
    content: o['content'],
    ...(createdAt !== undefined ? { createdAt } : {}),
  };
}

export function useSSE(baseUrl: string) {
  const setConnected = useStore((s) => s.setOpenCodeConnected);
  const upsertSession = useStore((s) => s.upsertSession);
  const upsertMessage = useStore((s) => s.upsertMessage);

  const [lastError, setLastError] = useState<string | null>(null);

  useEffect(() => {
    const ES = getEventSourceCtor();
    const es = new ES(`${baseUrl}/stream`);

    const handle = (data: string, eventTypeFromListener?: string) => {
      try {
        const parsed = JSON.parse(data) as StreamEventPayload;
        const type = typeof parsed.type === 'string' ? parsed.type : eventTypeFromListener;
        if (!type) return;

        const props = parsed.properties ?? {};
        const session = asSession(props['session']);
        const message = asMessage(props['message']);

        if (type === 'session.created' || type === 'session.updated') {
          if (session) upsertSession(session);
        }

        if (type === 'message.created' || type === 'message.updated') {
          // OpenCode events typically include a sessionId alongside the message.
          const sessionId = typeof props['sessionId'] === 'string' ? props['sessionId'] : session?.id;
          if (session && !sessionId) upsertSession(session);
          if (message && sessionId) upsertMessage(sessionId, message);
        }
      } catch (e) {
        setLastError(e instanceof Error ? e.message : 'Invalid SSE payload');
      }
    };

    es.onopen = () => {
      setLastError(null);
      setConnected(true);
    };

    es.onerror = () => {
      setConnected(false);
    };

    // Default "message" handler (when no explicit `event:` field is set).
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (es as any).onmessage = (e: { data: string }) => handle(e.data);

    // Explicit typed events (when server uses `event: session.created`, etc.)
    for (const t of ['session.created', 'session.updated', 'message.created', 'message.updated'] as const) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (es as any).addEventListener?.(t, (e: { data: string }) => handle(e.data, t));
    }

    return () => es.close();
  }, [baseUrl, setConnected, upsertMessage, upsertSession]);

  return useMemo(() => ({ lastError }), [lastError]);
}


