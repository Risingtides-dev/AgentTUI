import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import Spinner from 'ink-spinner';
import { useStore } from '../store.js';
import { fetchSessions } from '../hooks/useSSE.js';
import type { OpenCodeSession } from '../types.js';

interface StatusViewProps {
  onSelectSession: (session: OpenCodeSession) => void;
}

export function StatusView({ onSelectSession }: StatusViewProps) {
  const sessions = useStore((s) => s.sessions);
  const setSessions = useStore((s) => s.setSessions);
  const openCodeUrl = useStore((s) => s.openCodeUrl);
  const connected = useStore((s) => s.connected);
  
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  
  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, []);
  
  const loadSessions = async () => {
    setLoading(true);
    const loadedSessions = await fetchSessions(openCodeUrl);
    setSessions(loadedSessions);
    setLoading(false);
  };
  
  const maxIndex = Math.max(0, sessions.length - 1);
  const currentIndex = Math.min(selectedIndex, maxIndex);
  
  useInput((input, key) => {
    if (input === 'j' || key.downArrow) {
      setSelectedIndex(Math.min(currentIndex + 1, maxIndex));
    } else if (input === 'k' || key.upArrow) {
      setSelectedIndex(Math.max(currentIndex - 1, 0));
    } else if (key.return && sessions[currentIndex]) {
      onSelectSession(sessions[currentIndex]!);
    } else if (input === 'r') {
      loadSessions();
    }
  });
  
  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          OpenCode Sessions
        </Text>
        <Text dimColor> ({sessions.length})</Text>
        {loading && (
          <Box marginLeft={1}>
            <Text color="yellow">
              <Spinner type="dots" />
            </Text>
            <Text dimColor> Loading...</Text>
          </Box>
        )}
      </Box>
      
      <Box marginBottom={1}>
        <Text dimColor>Backend: </Text>
        <Text>{openCodeUrl}</Text>
        <Text dimColor> - </Text>
        <Text color={connected ? 'green' : 'red'}>
          {connected ? '● connected' : '○ disconnected'}
        </Text>
      </Box>
      
      {sessions.length === 0 ? (
        <Box marginTop={1}>
          <Text dimColor>
            {loading ? 'Loading sessions...' : 'No active sessions'}
          </Text>
        </Box>
      ) : (
        <Box flexDirection="column">
          {sessions.map((session, index) => {
            const isSelected = index === currentIndex;
            
            return (
              <Box key={session.id} marginBottom={1}>
                <Box width={2}>
                  <Text color={isSelected ? 'green' : undefined}>
                    {isSelected ? '▶ ' : '  '}
                  </Text>
                </Box>
                <Box flexDirection="column" flexGrow={1}>
                  <Box>
                    <Text bold color={isSelected ? 'green' : 'white'}>
                      {session.title || session.id}
                    </Text>
                    <Text dimColor> ({session.messageCount} messages)</Text>
                  </Box>
                  <Box>
                    <Text
                      color={
                        session.status === 'running'
                          ? 'yellow'
                          : session.status === 'error'
                          ? 'red'
                          : 'gray'
                      }
                    >
                      {session.status}
                    </Text>
                    {session.updatedAt && (
                      <>
                        <Text dimColor> - Updated: </Text>
                        <Text dimColor>{new Date(session.updatedAt).toLocaleString()}</Text>
                      </>
                    )}
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
      
      <Box marginTop={1} borderStyle="single" borderColor="gray" padding={1}>
        <Text dimColor>
          <Text bold>j/k</Text> or <Text bold>arrows</Text> navigate  
          <Text bold> Enter</Text> view conversation  
          <Text bold> r</Text> refresh
        </Text>
      </Box>
    </Box>
  );
}

