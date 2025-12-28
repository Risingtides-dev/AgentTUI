/**
 * Ink-based prototype for AgentTUI
 * 
 * This demonstrates what the UI could look like using Ink instead of OpenTUI.
 * Run with: npm install ink ink-text-input ink-spinner && tsx examples/ink-prototype.tsx
 */

import React, { useState, useEffect } from 'react';
import { render, Box, Text, useInput, useApp } from 'ink';

// Types
interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  toolCall?: ToolCall;
}

interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected' | 'executing';
  risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

// ============================================================================
// Components
// ============================================================================

const StatusBar: React.FC<{ contextTokens: number; maxTokens: number }> = ({ 
  contextTokens, 
  maxTokens 
}) => {
  const percentage = (contextTokens / maxTokens) * 100;
  const color = percentage > 80 ? 'red' : percentage > 60 ? 'yellow' : 'green';
  
  return (
    <Box borderStyle="single" borderColor="cyan" paddingX={1}>
      <Text bold color="cyan">AgentTUI</Text>
      <Text dimColor> | </Text>
      <Text color="gray">claude-3-5-sonnet</Text>
      <Text dimColor> | </Text>
      <Text color="green">●</Text>
      <Text> Connected</Text>
      <Box marginLeft="auto">
        <Text color="gray">Ctx: </Text>
        <Text color={color}>{(contextTokens / 1000).toFixed(1)}K</Text>
        <Text color="gray">/{(maxTokens / 1000)}K</Text>
      </Box>
    </Box>
  );
};

const MessageBubble: React.FC<{ message: Message }> = ({ message }) => {
  const roleColors = {
    user: 'green',
    assistant: 'blue',
    system: 'gray',
  };
  
  const roleIcons = {
    user: '> ',
    assistant: '< ',
    system: '* ',
  };
  
  const timeAgo = getTimeAgo(message.timestamp);
  
  return (
    <Box flexDirection="column" marginBottom={1}>
      <Box>
        <Text bold color={roleColors[message.role]}>
          {roleIcons[message.role]}{message.role.charAt(0).toUpperCase() + message.role.slice(1)}
        </Text>
        <Text color="gray" dimColor> {timeAgo}</Text>
      </Box>
      <Box paddingLeft={2}>
        <Text>{message.content}</Text>
      </Box>
      {message.toolCall && <ToolCallCard toolCall={message.toolCall} />}
    </Box>
  );
};

const ToolCallCard: React.FC<{ toolCall: ToolCall }> = ({ toolCall }) => {
  const statusColors = {
    pending: 'yellow',
    approved: 'green',
    rejected: 'red',
    executing: 'cyan',
  };
  
  const statusIcons = {
    pending: '⏳',
    approved: '✓',
    rejected: '✗',
    executing: '⚙',
  };
  
  const riskColors = {
    LOW: 'green',
    MEDIUM: 'yellow',
    HIGH: 'red',
    CRITICAL: 'redBright',
  };
  
  return (
    <Box 
      flexDirection="column"
      borderStyle="round" 
      borderColor={statusColors[toolCall.status]}
      padding={1}
      marginTop={1}
      marginLeft={2}
    >
      <Text color={statusColors[toolCall.status]} bold>
        {statusIcons[toolCall.status]} Tool Call: {toolCall.name}
      </Text>
      
      <Box flexDirection="column" marginTop={1}>
        {Object.entries(toolCall.args).map(([key, value], i) => (
          <Box key={key}>
            <Text color="gray">{i + 1}. {key}: </Text>
            <Text>{JSON.stringify(value)}</Text>
          </Box>
        ))}
      </Box>
      
      <Box marginTop={1}>
        <Text backgroundColor={riskColors[toolCall.risk]} color="black">
          {' '}{toolCall.risk} RISK{' '}
        </Text>
      </Box>
      
      {toolCall.status === 'pending' && (
        <Box marginTop={1}>
          <Text color="gray">[Y] Approve  [N] Reject  [D] Diff  [Q] Cancel</Text>
        </Box>
      )}
    </Box>
  );
};

const ChatInput: React.FC<{ 
  value: string; 
  onChange: (value: string) => void;
  onSubmit: () => void;
  focused: boolean;
}> = ({ value, onChange, onSubmit, focused }) => {
  useInput((input, key) => {
    if (!focused) return;
    
    if (key.return && !key.shift) {
      onSubmit();
    } else if (key.return && key.shift) {
      onChange(value + '\n');
    } else if (key.backspace || key.delete) {
      onChange(value.slice(0, -1));
    } else if (!key.ctrl && !key.meta && input) {
      onChange(value + input);
    }
  });
  
  const borderColor = focused ? 'green' : 'gray';
  const prompt = focused ? '> ' : '  ';
  
  return (
    <Box borderStyle="single" borderColor={borderColor} paddingX={1}>
      <Text color={focused ? 'green' : 'gray'}>{prompt}</Text>
      <Text>{value}</Text>
      {focused && <Text color="green">│</Text>}
    </Box>
  );
};

const ThinkingPanel: React.FC<{ thinking: string; isActive: boolean }> = ({ 
  thinking, 
  isActive 
}) => {
  return (
    <Box 
      flexDirection="column" 
      borderStyle="round" 
      borderColor={isActive ? 'magenta' : 'gray'}
      padding={1}
    >
      <Box marginBottom={1}>
        <Text bold color={isActive ? 'magenta' : 'gray'}>💭 Thinking</Text>
        {isActive && <Text color="magenta"> ...</Text>}
      </Box>
      <Box flexDirection="column">
        <Text color={isActive ? 'white' : 'gray'} dimColor={!isActive}>
          {thinking || 'No active thinking stream'}
        </Text>
      </Box>
    </Box>
  );
};

const Pane: React.FC<{
  title: string;
  messages: Message[];
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  focused: boolean;
  paneNumber: number;
}> = ({ title, messages, input, onInputChange, onSubmit, focused, paneNumber }) => {
  return (
    <Box 
      flexDirection="column" 
      borderStyle="round" 
      borderColor={focused ? 'cyan' : 'gray'}
      padding={1}
      width="50%"
    >
      {/* Pane Header */}
      <Box marginBottom={1}>
        <Text bold color={focused ? 'cyan' : 'gray'}>{title}</Text>
        <Box marginLeft="auto">
          <Text color="gray" dimColor>Pane {paneNumber}</Text>
        </Box>
      </Box>
      
      {/* Messages */}
      <Box flexDirection="column" flexGrow={1}>
        {messages.length === 0 ? (
          <Text color="gray" dimColor>No messages yet. Start typing below...</Text>
        ) : (
          messages.map(msg => <MessageBubble key={msg.id} message={msg} />)
        )}
      </Box>
      
      {/* Input */}
      <ChatInput 
        value={input} 
        onChange={onInputChange}
        onSubmit={onSubmit}
        focused={focused}
      />
    </Box>
  );
};

const HelpFooter: React.FC = () => {
  return (
    <Box borderStyle="single" borderColor="gray" paddingX={1}>
      <Text color="gray">
        ^C Quit  Tab Next  ^K Command  ^\ Split  ^W Close  ^T Thinking
      </Text>
    </Box>
  );
};

// ============================================================================
// Main App
// ============================================================================

const App: React.FC = () => {
  const { exit } = useApp();
  
  // State
  const [panes, setPanes] = useState([
    { id: '1', title: 'Main Session', messages: [] as Message[], input: '' },
  ]);
  const [focusedPane, setFocusedPane] = useState(0);
  const [thinking, setThinking] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [showThinking, setShowThinking] = useState(true);
  const [contextTokens, setContextTokens] = useState(4200);
  
  // Demo: Add sample messages on startup
  useEffect(() => {
    const sampleMessages: Message[] = [
      {
        id: '1',
        role: 'user',
        content: 'Implement a binary search function in TypeScript',
        timestamp: new Date(Date.now() - 120000),
      },
      {
        id: '2',
        role: 'assistant',
        content: 'I\'ll help you create a binary search function. Let me write the implementation.',
        timestamp: new Date(Date.now() - 118000),
        toolCall: {
          id: 'tool_1',
          name: 'write_file',
          args: {
            path: 'src/search.ts',
            content: 'export function binarySearch...',
          },
          status: 'pending',
          risk: 'MEDIUM',
        },
      },
    ];
    
    setPanes([{ ...panes[0], messages: sampleMessages }]);
    setThinking('Let me analyze the requirements. A binary search needs a sorted array. I\'ll implement both iterative and recursive versions for flexibility...');
    setIsThinking(true);
    
    // Simulate thinking completion after 3 seconds
    setTimeout(() => {
      setIsThinking(false);
    }, 3000);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  
  // Input handling
  useInput((input, key) => {
    // Global shortcuts
    if (key.ctrl && input === 'c') {
      exit();
    }
    
    if (key.tab) {
      setFocusedPane((focusedPane + 1) % panes.length);
    }
    
    if (key.ctrl && input === 't') {
      setShowThinking(!showThinking);
    }
    
    if (key.ctrl && input === '\\') {
      // Split pane (demo: just add a new pane)
      setPanes([...panes, { 
        id: String(panes.length + 1), 
        title: `Session ${panes.length + 1}`, 
        messages: [], 
        input: '' 
      }]);
    }
    
    // Tool approval (when focused on a message with pending tool)
    const currentPane = panes[focusedPane];
    const pendingTool = currentPane.messages.find(m => m.toolCall?.status === 'pending');
    
    if (pendingTool && pendingTool.toolCall) {
      if (input === 'y') {
        // Approve
        const updatedMessages = currentPane.messages.map(m => 
          m.id === pendingTool.id && m.toolCall
            ? { ...m, toolCall: { ...m.toolCall, status: 'approved' as const } }
            : m
        );
        setPanes(panes.map((p, i) => 
          i === focusedPane ? { ...p, messages: updatedMessages } : p
        ));
      } else if (input === 'n') {
        // Reject
        const updatedMessages = currentPane.messages.map(m => 
          m.id === pendingTool.id && m.toolCall
            ? { ...m, toolCall: { ...m.toolCall, status: 'rejected' as const } }
            : m
        );
        setPanes(panes.map((p, i) => 
          i === focusedPane ? { ...p, messages: updatedMessages } : p
        ));
      }
    }
  });
  
  // Handle message send
  const handleSubmit = (paneIndex: number) => {
    const pane = panes[paneIndex];
    if (!pane.input.trim()) return;
    
    const newMessage: Message = {
      id: String(Date.now()),
      role: 'user',
      content: pane.input,
      timestamp: new Date(),
    };
    
    const updatedPane = {
      ...pane,
      messages: [...pane.messages, newMessage],
      input: '',
    };
    
    setPanes(panes.map((p, i) => i === paneIndex ? updatedPane : p));
    setContextTokens(contextTokens + 100); // Demo: increment tokens
    
    // Simulate assistant response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: String(Date.now()),
        role: 'assistant',
        content: 'Processing your request...',
        timestamp: new Date(),
      };
      
      setPanes(prevPanes => prevPanes.map((p, i) => 
        i === paneIndex 
          ? { ...p, messages: [...p.messages, assistantMessage] }
          : p
      ));
    }, 1000);
  };
  
  return (
    <Box flexDirection="column" height="100%">
      <StatusBar contextTokens={contextTokens} maxTokens={200000} />
      
      <Box flexGrow={1}>
        {/* Main Panes */}
        {panes.map((pane, i) => (
          <Pane
            key={pane.id}
            title={pane.title}
            messages={pane.messages}
            input={pane.input}
            onInputChange={(value) => {
              setPanes(panes.map((p, idx) => 
                idx === i ? { ...p, input: value } : p
              ));
            }}
            onSubmit={() => handleSubmit(i)}
            focused={i === focusedPane}
            paneNumber={i + 1}
          />
        ))}
        
        {/* Thinking Panel */}
        {showThinking && (
          <Box width="30%">
            <ThinkingPanel thinking={thinking} isActive={isThinking} />
          </Box>
        )}
      </Box>
      
      <HelpFooter />
    </Box>
  );
};

// ============================================================================
// Utils
// ============================================================================

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

// ============================================================================
// Render
// ============================================================================

render(<App />);
