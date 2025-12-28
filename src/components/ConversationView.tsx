import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Text, useInput, useStdoutDimensions } from 'ink';
import Spinner from 'ink-spinner';
import { useStore } from '../store.js';
import type { OpenCodeMessage } from '../types.js';

function parseMessagesPayload(payload: unknown): OpenCodeMessage[] {
  const asMsg = (x: unknown): OpenCodeMessage | null => {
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
  };

  if (Array.isArray(payload)) return payload.map(asMsg).filter((m): m is OpenCodeMessage => m !== null);
  if (payload && typeof payload === 'object') {
    const o = payload as Record<string, unknown>;
    const inner = o['messages'];
    if (Array.isArray(inner)) return inner.map(asMsg).filter((m): m is OpenCodeMessage => m !== null);
  }
  return [];
}

export default function ConversationView({ sessionId, onBack }: { sessionId: string; onBack: () => void }) {
  const baseUrl = useStore((s) => s.openCodeBaseUrl);
  const session = useStore((s) => s.sessionsById[sessionId]);
  const messages = useStore((s) => s.messagesBySessionId[sessionId] ?? []);
  const setMessagesForSession = useStore((s) => s.setMessagesForSession);

  const [, rows] = useStdoutDimensions();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scrollOffset, setScrollOffset] = useState(0);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${baseUrl}/session/${sessionId}/message`);
      if (!res.ok) throw new Error(`GET /session/${sessionId}/message failed (${res.status})`);
      const json = (await res.json()) as unknown;
      const parsed = parseMessagesPayload(json);
      setMessagesForSession(sessionId, parsed);
      setScrollOffset(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch messages');
      setMessagesForSession(sessionId, []);
    } finally {
      setLoading(false);
    }
  }, [baseUrl, sessionId, setMessagesForSession]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useInput((input, key) => {
    if (key.escape) onBack();
    if (input === 'r') void refresh();

    if (input === 'j' || key.downArrow) setScrollOffset((o) => Math.max(0, o - 1));
    if (input === 'k' || key.upArrow)
      setScrollOffset((o) => Math.min(Math.max(0, messages.length - 1), o + 1));
  });

  const visibleCount = Math.max(5, rows - 6);
  const startIndex = Math.max(0, messages.length - visibleCount - scrollOffset);
  const endIndex = Math.min(messages.length, startIndex + visibleCount);
  const windowed = messages.slice(startIndex, endIndex);

  const header = useMemo(() => {
    const title = session?.title ?? sessionId;
    return `${title} (${messages.length} messages)`;
  }, [messages.length, session?.title, sessionId]);

  return (
    <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1}>
      <Box marginBottom={1}>
        <Text bold>{header}</Text>
        {loading ? (
          <Text color="yellow">
            {' '}
            <Spinner type="dots" />
          </Text>
        ) : null}
        {error ? <Text color="red">  {error}</Text> : null}
      </Box>

      <Box flexDirection="column" flexGrow={1} borderStyle="round" borderColor="gray" paddingX={1}>
        {windowed.length === 0 ? (
          <Text color="yellow">No messages. Press r to refresh.</Text>
        ) : (
          windowed.map((m) => (
            <Box key={m.id} flexDirection="column" marginBottom={1}>
              <Text>
                <Text color="cyan">{m.role}</Text>
                <Text color="gray"> {m.createdAt ?? ''}</Text>
              </Text>
              <Text wrap="wrap">{m.content}</Text>
            </Box>
          ))
        )}
      </Box>

      <Box marginTop={1}>
        <Text color="gray">
          k/↑ scroll up • j/↓ scroll down • r refresh • Esc back ({startIndex + 1}-{endIndex} of {messages.length})
        </Text>
      </Box>
    </Box>
  );
}


