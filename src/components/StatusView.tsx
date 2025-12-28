import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Text, useInput } from 'ink';
import Spinner from 'ink-spinner';
import { getOrderedSessions, useStore } from '../store.js';
import type { OpenCodeSession } from '../types.js';

function parseSessionsPayload(payload: unknown): OpenCodeSession[] {
  const asSession = (x: unknown): OpenCodeSession | null => {
    if (!x || typeof x !== 'object') return null;
    const o = x as Record<string, unknown>;
    if (typeof o['id'] !== 'string') return null;
    return {
      id: o['id'],
      title: typeof o['title'] === 'string' ? o['title'] : o['id'],
      status: o['status'] === 'running' || o['status'] === 'error' ? o['status'] : 'idle',
      messageCount: typeof o['messageCount'] === 'number' ? o['messageCount'] : 0,
    };
  };

  if (Array.isArray(payload)) return payload.map(asSession).filter((s): s is OpenCodeSession => s !== null);
  if (payload && typeof payload === 'object') {
    const o = payload as Record<string, unknown>;
    const inner = o['sessions'];
    if (Array.isArray(inner)) return inner.map(asSession).filter((s): s is OpenCodeSession => s !== null);
  }
  return [];
}

export default function StatusView({ onSelectSession }: { onSelectSession: (sessionId: string) => void }) {
  const baseUrl = useStore((s) => s.openCodeBaseUrl);
  const sessions = useStore((s) => getOrderedSessions(s));
  const setSessions = useStore((s) => s.setSessions);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${baseUrl}/session`);
      if (!res.ok) throw new Error(`GET /session failed (${res.status})`);
      const json = (await res.json()) as unknown;
      const parsed = parseSessionsPayload(json);
      setSessions(parsed);
      setSelectedIdx(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch sessions');
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, [baseUrl, setSessions]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const selected = sessions[selectedIdx] ?? null;

  useInput((input, key) => {
    if (input === 'r') void refresh();

    if (input === 'j' || key.downArrow) setSelectedIdx((i) => Math.min(sessions.length - 1, i + 1));
    if (input === 'k' || key.upArrow) setSelectedIdx((i) => Math.max(0, i - 1));

    if (key.return && selected) onSelectSession(selected.id);
  });

  const header = useMemo(() => {
    if (loading) return 'Status (loading…)';
    return `Status (${sessions.length} sessions)`;
  }, [loading, sessions.length]);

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

      <Box flexDirection="row" flexGrow={1}>
        <Box flexDirection="column" width="55%" marginRight={2}>
          {sessions.length === 0 ? (
            <Text color="yellow">No sessions. Press r to refresh.</Text>
          ) : (
            sessions.map((s, idx) => {
              const active = idx === selectedIdx;
              const statusColor = s.status === 'running' ? 'yellow' : s.status === 'error' ? 'red' : 'green';
              return (
                <Text key={s.id} color={active ? 'cyan' : undefined}>
                  {active ? '› ' : '  '}
                  <Text bold={active}>{s.title}</Text>
                  <Text color="gray">  ({s.id})</Text>
                  <Text>  </Text>
                  <Text color={statusColor}>{s.status}</Text>
                  <Text color="gray">  msgs:{s.messageCount}</Text>
                </Text>
              );
            })
          )}
        </Box>

        <Box flexDirection="column" flexGrow={1} borderStyle="round" borderColor="gray" paddingX={1}>
          {selected ? (
            <>
              <Text bold>{selected.title}</Text>
              <Text color="gray">{selected.id}</Text>
              <Text>
                Status: <Text color={selected.status === 'error' ? 'red' : selected.status === 'running' ? 'yellow' : 'green'}>{selected.status}</Text>
              </Text>
              <Text>
                Messages: <Text color="green">{String(selected.messageCount)}</Text>
              </Text>
              <Text color="gray">Enter to view conversation. r to refresh.</Text>
            </>
          ) : (
            <Text color="gray">Select a session…</Text>
          )}
        </Box>
      </Box>
    </Box>
  );
}


