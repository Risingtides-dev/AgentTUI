# Charm-Style UI Patterns for AgentTUI

This document shows how to implement Bubble Tea / Lip Gloss / Bubbles patterns in TypeScript with Ink.

---

## 1. The Elm Architecture (Bubble Tea Pattern)

Bubble Tea follows the Elm architecture: **Model → Update → View**

### Pattern in Go (Bubble Tea)

```go
type model struct {
    input  string
    cursor int
}

type Msg interface{}

func (m model) Update(msg Msg) (Model, tea.Cmd) {
    switch msg := msg.(type) {
    case tea.KeyMsg:
        switch msg.String() {
        case "enter":
            return m, sendMessage(m.input)
        }
    }
    return m, nil
}

func (m model) View() string {
    return fmt.Sprintf("> %s", m.input)
}
```

### Pattern in TypeScript (Ink + Zustand)

```typescript
// src/state/app-store.ts
import create from 'zustand';

// Model
interface AppModel {
  input: string;
  cursor: number;
  messages: Message[];
}

// Messages (Actions)
type AppMsg = 
  | { type: 'KEY_PRESS'; key: string }
  | { type: 'SUBMIT'; content: string }
  | { type: 'STREAM_TOKEN'; token: string };

// Update
function update(model: AppModel, msg: AppMsg): AppModel {
  switch (msg.type) {
    case 'KEY_PRESS':
      return { ...model, input: model.input + msg.key };
    
    case 'SUBMIT':
      return {
        ...model,
        messages: [...model.messages, { role: 'user', content: msg.content }],
        input: '',
      };
    
    case 'STREAM_TOKEN':
      const lastMsg = model.messages[model.messages.length - 1];
      return {
        ...model,
        messages: [
          ...model.messages.slice(0, -1),
          { ...lastMsg, content: lastMsg.content + msg.token },
        ],
      };
    
    default:
      return model;
  }
}

// Store (combines Model + Update)
export const useAppStore = create<{
  model: AppModel;
  dispatch: (msg: AppMsg) => void;
}>((set) => ({
  model: {
    input: '',
    cursor: 0,
    messages: [],
  },
  dispatch: (msg) => set((state) => ({ model: update(state.model, msg) })),
}));
```

```typescript
// src/components/App.tsx
import React, { useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { useAppStore } from '../state/app-store';

// View
export const App = () => {
  const { model, dispatch } = useAppStore();
  
  // Handle input (like Bubble Tea's Update)
  useInput((input, key) => {
    if (key.return) {
      dispatch({ type: 'SUBMIT', content: model.input });
    } else if (!key.ctrl && !key.meta) {
      dispatch({ type: 'KEY_PRESS', key: input });
    }
  });
  
  // Commands (like Bubble Tea's Cmd)
  useEffect(() => {
    const lastMsg = model.messages[model.messages.length - 1];
    if (lastMsg?.role === 'user') {
      // Simulate API call
      fetchAIResponse(lastMsg.content).then((stream) => {
        stream.on('data', (token) => {
          dispatch({ type: 'STREAM_TOKEN', token });
        });
      });
    }
  }, [model.messages]);
  
  return (
    <Box flexDirection="column">
      {/* Messages */}
      {model.messages.map((msg, i) => (
        <Text key={i}>{msg.role}: {msg.content}</Text>
      ))}
      
      {/* Input */}
      <Text>&gt; {model.input}</Text>
    </Box>
  );
};
```

**Key Principles**:
1. **Pure Update Function**: `update(model, msg) → model`
2. **No Side Effects in Update**: All async ops are "commands"
3. **Single Source of Truth**: One model state
4. **Immutable Updates**: Never mutate, always return new model

---

## 2. Styling System (Lip Gloss Pattern)

Lip Gloss provides composable, semantic styles.

### Pattern in Go (Lip Gloss)

```go
var (
    titleStyle = lipgloss.NewStyle().
        Bold(true).
        Foreground(lipgloss.Color("62")).
        Border(lipgloss.RoundedBorder()).
        Padding(1, 2)
    
    errorStyle = titleStyle.Copy().
        Foreground(lipgloss.Color("196")).
        Bold(true)
)

func main() {
    fmt.Println(titleStyle.Render("Hello World"))
    fmt.Println(errorStyle.Render("Error!"))
}
```

### Pattern in TypeScript (Custom Style System)

```typescript
// src/ui/styles.ts
import { BoxProps, TextProps } from 'ink';
import chalk from 'chalk';

// Base style type
interface Style {
  color?: string;
  backgroundColor?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  dimColor?: boolean;
}

interface BoxStyle extends Style {
  borderStyle?: BoxProps['borderStyle'];
  borderColor?: string;
  padding?: number;
  paddingX?: number;
  paddingY?: number;
  margin?: number;
  marginX?: number;
  marginY?: number;
}

// Style builder (like Lip Gloss)
class StyleBuilder {
  private style: BoxStyle = {};
  
  color(color: string): this {
    this.style.color = color;
    return this;
  }
  
  background(color: string): this {
    this.style.backgroundColor = color;
    return this;
  }
  
  bold(enabled = true): this {
    this.style.bold = enabled;
    return this;
  }
  
  border(style: BoxProps['borderStyle'] = 'single'): this {
    this.style.borderStyle = style;
    return this;
  }
  
  borderColor(color: string): this {
    this.style.borderColor = color;
    return this;
  }
  
  padding(padding: number): this {
    this.style.padding = padding;
    return this;
  }
  
  paddingX(padding: number): this {
    this.style.paddingX = padding;
    return this;
  }
  
  copy(): StyleBuilder {
    const builder = new StyleBuilder();
    builder.style = { ...this.style };
    return builder;
  }
  
  build(): BoxStyle {
    return this.style;
  }
}

export const createStyle = () => new StyleBuilder();

// Semantic styles (like Lip Gloss presets)
export const styles = {
  // Pane styles
  pane: {
    default: createStyle()
      .border('round')
      .borderColor('cyan')
      .padding(1)
      .build(),
    
    focused: createStyle()
      .border('round')
      .borderColor('green')
      .padding(1)
      .bold()
      .build(),
    
    inactive: createStyle()
      .border('round')
      .borderColor('gray')
      .padding(1)
      .build(),
  },
  
  // Message styles
  message: {
    user: {
      color: 'green',
      prefix: '> ',
      icon: '👤',
    },
    assistant: {
      color: 'blue',
      prefix: '< ',
      icon: '🤖',
    },
    system: {
      color: 'gray',
      prefix: '* ',
      icon: 'ℹ',
    },
  },
  
  // Tool call styles
  tool: {
    pending: createStyle()
      .border('round')
      .borderColor('yellow')
      .padding(1)
      .build(),
    
    approved: createStyle()
      .border('round')
      .borderColor('green')
      .padding(1)
      .build(),
    
    rejected: createStyle()
      .border('round')
      .borderColor('red')
      .padding(1)
      .build(),
  },
  
  // Risk level styles
  risk: {
    LOW: {
      color: 'black',
      backgroundColor: 'green',
      text: ' LOW ',
    },
    MEDIUM: {
      color: 'black',
      backgroundColor: 'yellow',
      text: ' MEDIUM ',
    },
    HIGH: {
      color: 'black',
      backgroundColor: 'red',
      text: ' HIGH ',
    },
    CRITICAL: {
      color: 'white',
      backgroundColor: 'redBright',
      text: ' CRITICAL ',
    },
  },
  
  // Status indicators
  status: {
    connected: {
      color: 'green',
      icon: '●',
      text: 'Connected',
    },
    disconnected: {
      color: 'red',
      icon: '●',
      text: 'Disconnected',
    },
    streaming: {
      color: 'yellow',
      icon: '◐',
      text: 'Streaming',
    },
  },
};

// Usage helper
export const applyStyle = (component: React.ReactNode, style: BoxStyle) => {
  return <Box {...style}>{component}</Box>;
};
```

```typescript
// src/components/StyledPane.tsx
import React from 'react';
import { Box, Text } from 'ink';
import { styles } from '../ui/styles';

export const StyledPane: React.FC<{
  title: string;
  focused: boolean;
  children: React.ReactNode;
}> = ({ title, focused, children }) => {
  const style = focused ? styles.pane.focused : styles.pane.default;
  
  return (
    <Box {...style} flexDirection="column">
      <Box marginBottom={1}>
        <Text bold color={focused ? 'green' : 'cyan'}>{title}</Text>
      </Box>
      {children}
    </Box>
  );
};
```

**Key Principles**:
1. **Composable**: Chain methods to build styles
2. **Semantic**: Name styles by purpose, not appearance
3. **Reusable**: Define once, use everywhere
4. **Themeable**: Easy to swap colors/styles

---

## 3. Reusable Components (Bubbles Pattern)

Bubbles provides ready-to-use components (spinner, text input, list, etc.)

### Pattern in Go (Bubbles)

```go
import "github.com/charmbracelet/bubbles/textinput"

type model struct {
    input textinput.Model
}

func (m model) Update(msg tea.Msg) (tea.Model, tea.Cmd) {
    var cmd tea.Cmd
    m.input, cmd = m.input.Update(msg)
    return m, cmd
}

func (m model) View() string {
    return m.input.View()
}
```

### Pattern in TypeScript (Custom Components)

```typescript
// src/components/bubbles/TextInput.tsx
import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';

export interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  focus?: boolean;
  multiline?: boolean;
  prefix?: string;
  maxLength?: number;
}

export const TextInput: React.FC<TextInputProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = '',
  focus = true,
  multiline = false,
  prefix = '> ',
  maxLength,
}) => {
  const [cursor, setCursor] = useState(value.length);
  
  useInput((input, key) => {
    if (!focus) return;
    
    // Submit
    if (key.return && !multiline) {
      onSubmit?.(value);
      return;
    }
    
    // Newline (multiline only)
    if (key.return && multiline && key.shift) {
      onChange(value + '\n');
      setCursor(cursor + 1);
      return;
    }
    
    // Backspace
    if (key.backspace || key.delete) {
      onChange(value.slice(0, -1));
      setCursor(Math.max(0, cursor - 1));
      return;
    }
    
    // Regular input
    if (!key.ctrl && !key.meta && input) {
      if (!maxLength || value.length < maxLength) {
        onChange(value + input);
        setCursor(cursor + 1);
      }
    }
  });
  
  const displayValue = value || placeholder;
  const showCursor = focus;
  
  return (
    <Box>
      <Text color={focus ? 'green' : 'gray'}>{prefix}</Text>
      <Text color={value ? 'white' : 'gray'}>{displayValue}</Text>
      {showCursor && <Text color="green">│</Text>}
      {maxLength && (
        <Text color="gray" dimColor> ({value.length}/{maxLength})</Text>
      )}
    </Box>
  );
};
```

```typescript
// src/components/bubbles/Spinner.tsx
import React, { useState, useEffect } from 'react';
import { Text } from 'ink';

const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

export const Spinner: React.FC<{ 
  text?: string; 
  color?: string;
  type?: 'dots' | 'line' | 'box';
}> = ({ 
  text = '', 
  color = 'cyan',
  type = 'dots',
}) => {
  const [frame, setFrame] = useState(0);
  
  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((f) => (f + 1) % SPINNER_FRAMES.length);
    }, 80);
    
    return () => clearInterval(timer);
  }, []);
  
  return (
    <Text color={color}>
      {SPINNER_FRAMES[frame]} {text}
    </Text>
  );
};
```

```typescript
// src/components/bubbles/ProgressBar.tsx
import React from 'react';
import { Box, Text } from 'ink';

export const ProgressBar: React.FC<{
  percent: number;
  width?: number;
  color?: string;
  showPercentage?: boolean;
  filled?: string;
  empty?: string;
}> = ({
  percent,
  width = 40,
  color = 'cyan',
  showPercentage = true,
  filled = '█',
  empty = '░',
}) => {
  const clampedPercent = Math.max(0, Math.min(100, percent));
  const filledWidth = Math.floor((width * clampedPercent) / 100);
  const emptyWidth = width - filledWidth;
  
  const barColor = 
    clampedPercent > 80 ? 'red' :
    clampedPercent > 60 ? 'yellow' :
    color;
  
  return (
    <Box>
      <Text color={barColor}>
        {filled.repeat(filledWidth)}
      </Text>
      <Text color="gray" dimColor>
        {empty.repeat(emptyWidth)}
      </Text>
      {showPercentage && (
        <Text color="gray"> {clampedPercent.toFixed(1)}%</Text>
      )}
    </Box>
  );
};
```

```typescript
// src/components/bubbles/SelectList.tsx
import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';

export interface SelectListItem {
  id: string;
  label: string;
  value: unknown;
}

export const SelectList: React.FC<{
  items: SelectListItem[];
  onSelect: (item: SelectListItem) => void;
  onCancel?: () => void;
  renderItem?: (item: SelectListItem, selected: boolean) => React.ReactNode;
}> = ({ items, onSelect, onCancel, renderItem }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  useInput((input, key) => {
    // Navigate
    if (key.upArrow || input === 'k') {
      setSelectedIndex((i) => Math.max(0, i - 1));
    }
    if (key.downArrow || input === 'j') {
      setSelectedIndex((i) => Math.min(items.length - 1, i + 1));
    }
    
    // Select
    if (key.return || input === ' ') {
      onSelect(items[selectedIndex]);
    }
    
    // Cancel
    if (key.escape || input === 'q') {
      onCancel?.();
    }
  });
  
  return (
    <Box flexDirection="column">
      {items.map((item, i) => {
        const selected = i === selectedIndex;
        
        if (renderItem) {
          return (
            <Box key={item.id}>
              {renderItem(item, selected)}
            </Box>
          );
        }
        
        return (
          <Box key={item.id}>
            <Text color={selected ? 'cyan' : 'white'}>
              {selected ? '❯ ' : '  '}
              {item.label}
            </Text>
          </Box>
        );
      })}
    </Box>
  );
};
```

```typescript
// src/components/bubbles/Table.tsx
import React from 'react';
import { Box, Text } from 'ink';

export const Table: React.FC<{
  headers: string[];
  rows: string[][];
  columnWidths?: number[];
  border?: boolean;
}> = ({ headers, rows, columnWidths, border = true }) => {
  const widths = columnWidths || headers.map(() => 20);
  
  const renderRow = (cells: string[], isHeader = false) => (
    <Box>
      {cells.map((cell, i) => (
        <Box key={i} width={widths[i]} marginRight={2}>
          <Text bold={isHeader} color={isHeader ? 'cyan' : 'white'}>
            {cell.padEnd(widths[i]).slice(0, widths[i])}
          </Text>
        </Box>
      ))}
    </Box>
  );
  
  return (
    <Box flexDirection="column" borderStyle={border ? 'single' : undefined}>
      {renderRow(headers, true)}
      <Box>
        <Text color="gray">{'─'.repeat(widths.reduce((a, b) => a + b + 2, 0))}</Text>
      </Box>
      {rows.map((row, i) => (
        <Box key={i}>
          {renderRow(row)}
        </Box>
      ))}
    </Box>
  );
};
```

**Usage Examples**:

```typescript
// Using the components
import { TextInput, Spinner, ProgressBar, SelectList, Table } from './components/bubbles';

const App = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(45);
  
  return (
    <Box flexDirection="column">
      {/* Text Input */}
      <TextInput
        value={input}
        onChange={setInput}
        onSubmit={(val) => console.log('Submitted:', val)}
        placeholder="Type a message..."
        maxLength={500}
      />
      
      {/* Spinner */}
      {loading && <Spinner text="Loading..." color="cyan" />}
      
      {/* Progress */}
      <ProgressBar percent={progress} width={40} />
      
      {/* Select List */}
      <SelectList
        items={[
          { id: '1', label: 'Option 1', value: 1 },
          { id: '2', label: 'Option 2', value: 2 },
        ]}
        onSelect={(item) => console.log('Selected:', item)}
      />
      
      {/* Table */}
      <Table
        headers={['Tool', 'Status', 'Duration']}
        rows={[
          ['write_file', 'completed', '1.2s'],
          ['read_file', 'pending', '—'],
        ]}
      />
    </Box>
  );
};
```

---

## 4. Key Binding System

### Pattern in Go (Bubble Tea)

```go
import "github.com/charmbracelet/bubbles/key"

type keyMap struct {
    Up    key.Binding
    Down  key.Binding
    Quit  key.Binding
}

var keys = keyMap{
    Up: key.NewBinding(
        key.WithKeys("up", "k"),
        key.WithHelp("↑/k", "move up"),
    ),
    Down: key.NewBinding(
        key.WithKeys("down", "j"),
        key.WithHelp("↓/j", "move down"),
    ),
    Quit: key.NewBinding(
        key.WithKeys("q", "ctrl+c"),
        key.WithHelp("q", "quit"),
    ),
}

func (m model) Update(msg tea.Msg) (tea.Model, tea.Cmd) {
    switch msg := msg.(type) {
    case tea.KeyMsg:
        switch {
        case key.Matches(msg, keys.Quit):
            return m, tea.Quit
        case key.Matches(msg, keys.Up):
            m.cursor--
        }
    }
    return m, nil
}
```

### Pattern in TypeScript

```typescript
// src/ui/keybindings.ts
import { Key } from 'ink';

export interface KeyBinding {
  keys: string[];
  description: string;
  category?: string;
}

export interface KeyMap {
  [action: string]: KeyBinding;
}

// App key bindings
export const keyMap: KeyMap = {
  // Navigation
  quit: {
    keys: ['q', 'ctrl+c'],
    description: 'Quit application',
    category: 'App',
  },
  next_pane: {
    keys: ['tab', 'ctrl+l', 'ctrl+right'],
    description: 'Next pane',
    category: 'Navigation',
  },
  prev_pane: {
    keys: ['shift+tab', 'ctrl+h', 'ctrl+left'],
    description: 'Previous pane',
    category: 'Navigation',
  },
  
  // Chat
  send_message: {
    keys: ['enter'],
    description: 'Send message',
    category: 'Chat',
  },
  newline: {
    keys: ['shift+enter'],
    description: 'New line',
    category: 'Chat',
  },
  
  // Tools
  approve_tool: {
    keys: ['y', 'enter'],
    description: 'Approve tool call',
    category: 'Tools',
  },
  reject_tool: {
    keys: ['n', 'escape'],
    description: 'Reject tool call',
    category: 'Tools',
  },
  show_diff: {
    keys: ['d'],
    description: 'Show diff',
    category: 'Tools',
  },
  
  // Layout
  split_vertical: {
    keys: ['ctrl+\\'],
    description: 'Split pane vertically',
    category: 'Layout',
  },
  split_horizontal: {
    keys: ['ctrl+-'],
    description: 'Split pane horizontally',
    category: 'Layout',
  },
  close_pane: {
    keys: ['ctrl+w'],
    description: 'Close pane',
    category: 'Layout',
  },
  
  // Features
  toggle_thinking: {
    keys: ['ctrl+t'],
    description: 'Toggle thinking stream',
    category: 'Features',
  },
  command_palette: {
    keys: ['ctrl+k'],
    description: 'Command palette',
    category: 'Features',
  },
};

// Helper: Check if key matches binding
export function matches(input: string, key: Key, binding: KeyBinding): boolean {
  return binding.keys.some(k => {
    // Simple match
    if (k === input) return true;
    
    // Modifier + key
    const parts = k.split('+');
    if (parts.length === 2) {
      const [modifier, keyName] = parts;
      if (modifier === 'ctrl' && key.ctrl && keyName === input) return true;
      if (modifier === 'shift' && key.shift && keyName === input) return true;
      if (modifier === 'meta' && key.meta && keyName === input) return true;
    }
    
    // Special keys
    if (k === 'enter' && key.return) return true;
    if (k === 'escape' && key.escape) return true;
    if (k === 'tab' && key.tab) return true;
    
    return false;
  });
}

// Usage in component
import { useInput } from 'ink';
import { keyMap, matches } from '../ui/keybindings';

const App = () => {
  useInput((input, key) => {
    if (matches(input, key, keyMap.quit)) {
      process.exit(0);
    }
    
    if (matches(input, key, keyMap.next_pane)) {
      focusNextPane();
    }
    
    if (matches(input, key, keyMap.approve_tool)) {
      approvePendingTool();
    }
  });
  
  return <Box>...</Box>;
};
```

```typescript
// src/components/HelpPanel.tsx
import React from 'react';
import { Box, Text } from 'ink';
import { keyMap } from '../ui/keybindings';

export const HelpPanel: React.FC = () => {
  const categories = [...new Set(
    Object.values(keyMap).map(b => b.category || 'Other')
  )];
  
  return (
    <Box flexDirection="column" padding={1}>
      <Text bold color="cyan">Keyboard Shortcuts</Text>
      
      {categories.map(category => (
        <Box key={category} flexDirection="column" marginTop={1}>
          <Text bold color="yellow">{category}</Text>
          
          {Object.entries(keyMap)
            .filter(([_, binding]) => binding.category === category)
            .map(([action, binding]) => (
              <Box key={action}>
                <Box width={20}>
                  <Text color="gray">{binding.keys.join(', ')}</Text>
                </Box>
                <Text>{binding.description}</Text>
              </Box>
            ))}
        </Box>
      ))}
    </Box>
  );
};
```

---

## 5. Complete Example: Chat Pane

Putting it all together:

```typescript
// src/components/ChatPane.tsx
import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { useAppStore } from '../state/app-store';
import { keyMap, matches } from '../ui/keybindings';
import { styles } from '../ui/styles';
import { TextInput, Spinner, ProgressBar } from './bubbles';

export const ChatPane: React.FC<{
  paneId: string;
  focused: boolean;
}> = ({ paneId, focused }) => {
  const { model, dispatch } = useAppStore();
  const pane = model.panes.get(paneId);
  const session = model.sessions.get(pane.sessionId);
  
  const [input, setInput] = useState('');
  
  // Key handling
  useInput((input, key) => {
    if (!focused) return;
    
    if (matches(input, key, keyMap.send_message) && input) {
      dispatch({ type: 'SUBMIT', paneId, content: input });
      setInput('');
    }
  });
  
  // Calculate context usage
  const contextPercent = (session.tokenCount / 200000) * 100;
  
  return (
    <Box 
      {...(focused ? styles.pane.focused : styles.pane.default)}
      flexDirection="column"
    >
      {/* Header */}
      <Box marginBottom={1}>
        <Text bold color={focused ? 'cyan' : 'gray'}>
          {session.model}
        </Text>
        <Box marginLeft="auto">
          <ProgressBar
            percent={contextPercent}
            width={20}
            showPercentage={false}
          />
        </Box>
      </Box>
      
      {/* Messages */}
      <Box flexDirection="column" flexGrow={1}>
        {session.messages.length === 0 ? (
          <Text color="gray" dimColor>
            No messages yet. Start typing below...
          </Text>
        ) : (
          session.messages.map((msg, i) => (
            <MessageBubble key={msg.id} message={msg} />
          ))
        )}
        
        {/* Streaming indicator */}
        {session.streamState.isStreaming && (
          <Box>
            <Spinner text="Thinking..." color="cyan" />
          </Box>
        )}
      </Box>
      
      {/* Input */}
      <TextInput
        value={input}
        onChange={setInput}
        onSubmit={(val) => {
          dispatch({ type: 'SUBMIT', paneId, content: val });
          setInput('');
        }}
        focus={focused}
        placeholder="Type a message..."
        maxLength={500}
      />
    </Box>
  );
};

// Message component
const MessageBubble: React.FC<{ message: Message }> = ({ message }) => {
  const style = styles.message[message.role];
  
  return (
    <Box flexDirection="column" marginBottom={1}>
      <Box>
        <Text color={style.color} bold>
          {style.icon} {message.role}
        </Text>
        <Text color="gray" dimColor> {getTimeAgo(message.timestamp)}</Text>
      </Box>
      <Box paddingLeft={2}>
        <Text>{message.content}</Text>
      </Box>
      {message.toolCall && <ToolCallCard toolCall={message.toolCall} />}
    </Box>
  );
};
```

---

## Summary: Charm Patterns in AgentTUI

| Pattern | Bubble Tea (Go) | AgentTUI (TypeScript + Ink) |
|---------|-----------------|----------------------------|
| Architecture | Model-Update-View | Zustand store + React |
| Styling | Lip Gloss | Custom style builder |
| Components | Bubbles | Custom Ink components |
| Key Bindings | key.Matches | Custom matches() |
| Layouts | FlexBox-like | Ink's Box (flexbox) |
| Testing | tea.TestProgram | ink-testing-library |

**The key insight**: Charm's patterns are about **architecture and UX**, not specific to Go. We can replicate the same clean, composable patterns in TypeScript with Ink.

---

*Last Updated: 2025-12-28*
