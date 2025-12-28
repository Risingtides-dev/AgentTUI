import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import Spinner from 'ink-spinner';
import { useStore } from '../store.js';
import { fetchMessages } from '../hooks/useSSE.js';
import type { OpenCodeSession } from '../types.js';

interface ConversationViewProps {
  session: OpenCodeSession;
  onBack: () => void;
}

export function ConversationView({ session, onBack }: ConversationViewProps) {
  const messages = useStore((s) => s.messages.filter((m) => m.sessionId === session.id));
  const setMessages = useStore((s) => s.setMessages);
  const openCodeUrl = useStore((s) => s.openCodeUrl);
  
  const [loading, setLoading] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  
  // Load messages on mount
  useEffect(() => {
    loadMessages();
  }, [session.id]);
  
  const loadMessages = async () => {
    setLoading(true);
    const loadedMessages = await fetchMessages(openCodeUrl, session.id);
    setMessages(loadedMessages);
    setLoading(false);
  };
  
  useInput((input, key) => {
    if (key.escape) {
      onBack();
    } else if (input === 'j' || key.downArrow) {
      setScrollOffset(Math.min(scrollOffset + 1, Math.max(0, messages.length - 10)));
    } else if (input === 'k' || key.upArrow) {
      setScrollOffset(Math.max(scrollOffset - 1, 0));
    } else if (input === 'r') {
      loadMessages();
    }
  });
  
  // Get visible messages (pagination)
  const visibleMessages = messages.slice(scrollOffset, scrollOffset + 10);
  
  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          Conversation: {session.title || session.id}
        </Text>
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
        <Text dimColor>Session ID: </Text>
        <Text>{session.id}</Text>
        <Text dimColor> - Status: </Text>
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
      </Box>
      
      {messages.length === 0 ? (
        <Box marginTop={1}>
          <Text dimColor>
            {loading ? 'Loading messages...' : 'No messages in this session'}
          </Text>
        </Box>
      ) : (
        <Box flexDirection="column">
          {scrollOffset > 0 && (
            <Box marginBottom={1}>
              <Text dimColor>
                ↑ {scrollOffset} more messages above (k to scroll up)
              </Text>
            </Box>
          )}
          
          {visibleMessages.map((message) => {
            const roleColor =
              message.role === 'user'
                ? 'green'
                : message.role === 'assistant'
                ? 'blue'
                : 'gray';
            
            return (
              <Box key={message.id} marginBottom={1} flexDirection="column">
                <Box>
                  <Text bold color={roleColor}>
                    {message.role.toUpperCase()}
                  </Text>
                  <Text dimColor> - {new Date(message.timestamp).toLocaleTimeString()}</Text>
                </Box>
                <Box marginLeft={2}>
                  <Text>{message.content || <Text dimColor>(empty)</Text>}</Text>
                </Box>
                {message.toolCalls && message.toolCalls.length > 0 && (
                  <Box marginLeft={2}>
                    <Text color="yellow">
                      🛠 {message.toolCalls.length} tool call(s)
                    </Text>
                  </Box>
                )}
              </Box>
            );
          })}
          
          {scrollOffset + 10 < messages.length && (
            <Box marginTop={1}>
              <Text dimColor>
                ↓ {messages.length - scrollOffset - 10} more messages below (j to scroll down)
              </Text>
            </Box>
          )}
        </Box>
      )}
      
      <Box marginTop={1} borderStyle="single" borderColor="gray" padding={1}>
        <Text dimColor>
          <Text bold>j/k</Text> or <Text bold>arrows</Text> scroll  
          <Text bold> r</Text> refresh  
          <Text bold> Esc</Text> back
        </Text>
      </Box>
    </Box>
  );
}

