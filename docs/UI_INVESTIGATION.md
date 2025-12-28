# UI Framework Investigation for AgentTUI

## Current State

AgentTUI is currently using **OpenTUI** (`@opentui/core` v0.1.62), a Zig-based native renderer with TypeScript bindings. The implementation is in early stages with only basic validation code.

### Current Dependencies
- `@opentui/core` - Zig native renderer
- `chalk` - Terminal colors (but unused with OpenTUI)
- `zustand` - State management
- `diff` - Diff display utilities

## Problem Statement

The project has a "sound build but the UI hasn't been focused on." We need to investigate better terminal UI approaches inspired by Charm's Bubble Tea ecosystem, but adapted for TypeScript/Node.js.

---

## Alternative Framework Options

### Option 1: Ink (React for CLIs) ⭐ RECOMMENDED

**Package**: `ink` + `ink-ui` ecosystem

**Pros:**
- React-based: Familiar component model, hooks, state management
- Mature ecosystem with many UI components
- Active development (160k+ weekly downloads)
- Built-in focus management via `useFocus()`
- Excellent performance with selective rendering
- Large ecosystem of components:
  - `ink-text-input` - Text input with cursor
  - `ink-select-input` - Selection lists
  - `ink-spinner` - Loading indicators
  - `ink-table` - Tables
  - `ink-gradient` - Gradients
  - `ink-big-text` - ASCII art text
  - `ink-markdown` - Markdown rendering
  - `ink-testing-library` - Testing utilities

**Cons:**
- Different rendering model than OpenTUI (may need architecture changes)
- Not as low-level as native renderers

**Charm Equivalents:**
- Bubble Tea → Ink's Component model
- Lip Gloss → Ink's styling system + `chalk` + `gradient-string`
- Bubbles (components) → Ink ecosystem packages

**Example:**
```typescript
import React, { useState } from 'react';
import { render, Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';

const ChatPane = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  useInput((input, key) => {
    if (key.return) {
      setMessages([...messages, { role: 'user', content: input }]);
      setInput('');
    }
  });

  return (
    <Box flexDirection="column" height="100%">
      <Box flexDirection="column" flexGrow={1} borderStyle="round" borderColor="cyan">
        {messages.map((msg, i) => (
          <Box key={i} marginBottom={1}>
            <Text color="gray">[{msg.role}]</Text>
            <Text> {msg.content}</Text>
          </Box>
        ))}
      </Box>
      <Box>
        <Text color="green">{'> '}</Text>
        <TextInput value={input} onChange={setInput} />
      </Box>
    </Box>
  );
};

render(<ChatPane />);
```

**Estimated Migration Effort**: 3-5 days
**Suitability**: ⭐⭐⭐⭐⭐ (Excellent)

---

### Option 2: Blessed + Blessed-Contrib

**Package**: `blessed` + `blessed-contrib`

**Pros:**
- Low-level control similar to OpenTUI
- Widget-based (boxes, lists, inputs, etc.)
- Built-in focus management
- Mouse support
- Proven in production (used by many CLIs)

**Cons:**
- Older, less active development
- Imperative API (harder to manage state)
- No built-in React-like component model
- Documentation could be better

**Charm Equivalents:**
- Bubble Tea → Blessed's widget system
- Lip Gloss → Blessed's styling properties
- Bubbles → blessed-contrib widgets

**Example:**
```typescript
import blessed from 'blessed';

const screen = blessed.screen({
  smartCSR: true,
  title: 'AgentTUI'
});

const chatBox = blessed.box({
  top: 0,
  left: 0,
  width: '100%',
  height: '100%-3',
  content: 'Messages here...',
  tags: true,
  border: {
    type: 'line'
  },
  style: {
    fg: 'white',
    border: {
      fg: 'cyan'
    }
  },
  scrollable: true,
  alwaysScroll: true
});

const input = blessed.textbox({
  bottom: 0,
  left: 0,
  width: '100%',
  height: 3,
  keys: true,
  inputOnFocus: true,
  border: {
    type: 'line'
  }
});

screen.append(chatBox);
screen.append(input);
screen.render();
```

**Estimated Migration Effort**: 2-3 days
**Suitability**: ⭐⭐⭐⭐ (Good)

---

### Option 3: Pastel (React-based, Ink alternative)

**Package**: `pastel`

**Pros:**
- React-based like Ink
- Modern, active development
- CLI framework with routing
- Built-in command handling

**Cons:**
- Smaller ecosystem than Ink
- More opinionated (CLI commands focus)
- Less mature

**Estimated Migration Effort**: 3-5 days
**Suitability**: ⭐⭐⭐ (Fair)

---

### Option 4: Stay with OpenTUI + Build Custom Components

**Current Approach**: Continue with OpenTUI

**Pros:**
- Already integrated
- Native performance (Zig)
- Low-level control
- No migration needed

**Cons:**
- Less mature ecosystem
- Need to build everything from scratch
- Limited community resources
- No built-in focus management
- Smaller community

**What We'd Need to Build:**
1. Custom focus management system ✓ (planned)
2. Input components
3. Scroll containers
4. Modal dialogs
5. Selection lists
6. Progress bars
7. Markdown renderer
8. Diff viewer
9. Tab navigation
10. Layout system

**Estimated Build Effort**: 10-15 days for all components
**Suitability**: ⭐⭐⭐ (Fair)

---

## Charm-Style Features for AgentTUI

Regardless of framework choice, we should implement these Charm-inspired patterns:

### 1. **Bubble Tea's Elm Architecture** (Model-Update-View)
```typescript
// Model
interface Model {
  panes: PaneState[];
  focusedPane: number;
  input: string;
}

// Update (Messages)
type Msg = 
  | { type: 'KeyPress', key: string }
  | { type: 'StreamToken', token: string }
  | { type: 'ToolCall', tool: ToolCall };

function update(model: Model, msg: Msg): Model {
  // Pure state transitions
}

// View
function view(model: Model): JSX.Element {
  // Pure rendering
}
```

### 2. **Lip Gloss-Style Styling**

Create a styling system with composable styles:

```typescript
// Instead of inline styles, use semantic style definitions
const styles = {
  paneHeader: {
    borderColor: 'cyan',
    borderStyle: 'round',
    padding: 1,
    bold: true,
  },
  message: {
    user: { color: 'green', prefix: '> ' },
    assistant: { color: 'blue', prefix: '< ' },
    system: { color: 'gray', prefix: '* ' },
  },
  toolCall: {
    pending: { color: 'yellow', icon: '⏳' },
    approved: { color: 'green', icon: '✓' },
    rejected: { color: 'red', icon: '✗' },
  },
  risk: {
    LOW: { color: 'green', bg: 'black' },
    MEDIUM: { color: 'yellow', bg: 'black' },
    HIGH: { color: 'red', bg: 'black' },
    CRITICAL: { color: 'white', bg: 'red' },
  }
};
```

### 3. **Bubbles-Style Reusable Components**

Build a component library:

```typescript
// Spinner Component (like Bubbles' spinner)
<Spinner type="dots" color="cyan" text="Thinking..." />

// Input Component (like Bubbles' textinput)
<TextInput
  placeholder="Message..."
  value={input}
  onChange={setInput}
  onSubmit={handleSend}
  multiline={false}
  focus={isFocused}
/>

// List Component (like Bubbles' list)
<SelectList
  items={toolCalls}
  renderItem={(tool) => <ToolCallItem tool={tool} />}
  onSelect={handleApprove}
  onCancel={handleReject}
/>

// Progress Component (like Bubbles' progress)
<ProgressBar
  percent={contextUsage}
  width={30}
  showPercentage={true}
  color={contextUsage > 80 ? 'red' : 'cyan'}
/>

// Table Component (like Bubbles' table)
<Table
  headers={['Tool', 'Args', 'Status', 'Duration']}
  rows={toolHistory}
  border={true}
/>
```

### 4. **Key Binding System** (like Bubble Tea's key.Matches)

```typescript
const keyMap = {
  quit: ['q', 'ctrl+c'],
  send: ['enter'],
  newline: ['shift+enter'],
  split_vertical: ['ctrl+\\'],
  split_horizontal: ['ctrl+-'],
  next_pane: ['ctrl+right', 'alt+l'],
  prev_pane: ['ctrl+left', 'alt+h'],
  approve: ['y', 'enter'],
  reject: ['n', 'escape'],
  command_palette: ['ctrl+k'],
};

useInput((input, key) => {
  if (matches(key, keyMap.quit)) {
    process.exit(0);
  }
  // ... etc
});
```

### 5. **Viewport/Scrolling** (like Bubble Tea's viewport)

```typescript
<ScrollBox
  content={messages}
  height={terminalHeight - 5}
  autoScroll={isStreaming}
  scrollToBottom={scrollToBottom}
  showScrollbar={true}
/>
```

---

## Recommended UI Enhancements

### Phase 1: Foundation (Week 1)

1. **Migrate to Ink** (if chosen) OR **Build OpenTUI Components**
   - Set up component architecture
   - Basic layout system
   - Focus management

2. **Implement Charm-style Architecture**
   - Model-Update-View pattern
   - Pure state transitions
   - Zustand integration

3. **Create Style System**
   - Color palette
   - Semantic styles
   - Theme support (dark/light)

### Phase 2: Core Components (Week 2)

1. **Message Display**
   - Syntax-highlighted code blocks
   - Markdown rendering
   - Streaming animation (cursor, fade-in)
   - Role badges with icons
   - Timestamps (relative: "2m ago")

2. **Input Component**
   - Multi-line support
   - Auto-completion hints
   - Character count
   - Submit indicator

3. **Pane System**
   - Rounded borders
   - Pane headers with model/session info
   - Focus indicators (color change)
   - Resize handles

### Phase 3: Advanced Features (Week 3)

1. **Tool Call UI**
   - Card-style tool displays
   - Syntax-highlighted JSON args
   - Risk level badges
   - Keyboard shortcuts (Y/N)
   - Diff previews for file changes

2. **Thinking Stream**
   - Separate collapsible panel
   - Fade effect when complete
   - Token-by-token animation
   - Toggle with Ctrl+T

3. **Context Gauge**
   - Progress bar
   - Color-coded (green → yellow → red)
   - Token count tooltip
   - Click to expand details

### Phase 4: Polish (Week 4)

1. **Animations**
   - Smooth scroll
   - Fade-in messages
   - Spinner variations
   - Loading states

2. **Accessibility**
   - Screen reader hints
   - High contrast mode
   - Keyboard-only navigation
   - Focus indicators

3. **Error States**
   - Graceful error displays
   - Retry buttons
   - Connection status indicator

---

## Specific Charm Components to Emulate

### From Bubbles Library:

| Bubbles Component | AgentTUI Use Case | Implementation |
|------------------|-------------------|----------------|
| `textinput` | Chat input | `ink-text-input` or custom |
| `textarea` | Multi-line input | `ink-text-input` multiline |
| `spinner` | Loading, streaming | `ink-spinner` |
| `progress` | Context gauge, file uploads | Custom progress bar |
| `list` | Tool selection, model picker | `ink-select-input` |
| `table` | Tool history, session list | `ink-table` |
| `viewport` | Message scrolling | Custom scroll box |
| `help` | Keyboard shortcuts | Custom help modal |
| `key` | Key bindings | `ink`'s `useInput` |

### From Lip Gloss:

| Lip Gloss Feature | AgentTUI Use Case | Implementation |
|------------------|-------------------|----------------|
| `Style.Border()` | Panes, modals | `ink` Box borders |
| `Style.Foreground()` | Text colors | `ink` Text color prop |
| `Style.Bold()` | Headers, emphasis | `ink` Text bold prop |
| `Style.Padding()` | Spacing | `ink` Box padding |
| `Style.Margin()` | Layout | `ink` Box margin |
| `Style.Align()` | Center content | `ink` flexbox |
| `Style.Width()` | Fixed widths | `ink` Box width |
| `AdaptiveColor` | Theme support | Custom theme system |

---

## Mock UI Design (Ink-based)

```typescript
import React from 'react';
import { Box, Text, useInput } from 'ink';
import { TextInput, Spinner, SelectInput } from './components';

export const AgentTUI = () => {
  return (
    <Box flexDirection="column" height="100%">
      {/* Status Bar */}
      <Box borderStyle="single" borderColor="cyan" paddingX={1}>
        <Text bold color="cyan">AgentTUI</Text>
        <Text> | </Text>
        <Text color="gray">claude-3-5-sonnet</Text>
        <Text> | </Text>
        <Text color="green">●</Text>
        <Text> Connected</Text>
        <Box marginLeft="auto">
          <Text color="gray">Ctx: </Text>
          <Text color="yellow">4.2K</Text>
          <Text color="gray">/200K</Text>
        </Box>
      </Box>

      {/* Pane Container */}
      <Box flexGrow={1}>
        {/* Left Pane */}
        <Box 
          flexDirection="column" 
          width="50%" 
          borderStyle="round" 
          borderColor="cyan"
          padding={1}
        >
          <Box marginBottom={1}>
            <Text bold color="cyan">Main Session</Text>
            <Box marginLeft="auto">
              <Text color="gray" dimColor>Pane 1</Text>
            </Box>
          </Box>

          {/* Messages */}
          <Box flexDirection="column" flexGrow={1}>
            <Box marginBottom={1}>
              <Text color="green" bold>User</Text>
              <Text color="gray"> 2m ago</Text>
              <Box marginTop={0}>
                <Text>Implement a binary search function</Text>
              </Box>
            </Box>

            <Box marginBottom={1}>
              <Text color="blue" bold>Assistant</Text>
              <Text color="gray"> 2m ago</Text>
              <Box marginTop={0}>
                <Text>I'll help you create a binary search function.</Text>
              </Box>
              
              {/* Tool Call Card */}
              <Box 
                marginTop={1}
                borderStyle="round" 
                borderColor="yellow"
                padding={1}
              >
                <Text color="yellow" bold>⏳ Tool Call: write_file</Text>
                <Box marginTop={0}>
                  <Text color="gray">1. path: </Text>
                  <Text>src/search.ts</Text>
                </Box>
                <Box>
                  <Text color="gray">2. content: </Text>
                  <Text color="gray">{"<truncated>"}</Text>
                </Box>
                <Box marginTop={1}>
                  <Text backgroundColor="yellow" color="black"> MEDIUM RISK </Text>
                </Box>
                <Box marginTop={1}>
                  <Text color="gray">[Y] Approve  [N] Reject  [D] Diff</Text>
                </Box>
              </Box>
            </Box>

            <Box>
              <Spinner type="dots" />
              <Text color="gray"> Thinking...</Text>
            </Box>
          </Box>

          {/* Input */}
          <Box borderStyle="single" borderColor="green" paddingX={1}>
            <Text color="green">{'> '}</Text>
            <TextInput placeholder="Type a message..." />
          </Box>
        </Box>

        {/* Right Pane - Thinking */}
        <Box 
          flexDirection="column" 
          width="50%" 
          borderStyle="round" 
          borderColor="magenta"
          padding={1}
        >
          <Box marginBottom={1}>
            <Text bold color="magenta">💭 Thinking Stream</Text>
          </Box>
          <Box flexDirection="column">
            <Text color="gray" dimColor>
              Let me analyze the requirements. A binary search
              needs a sorted array. I'll implement both iterative
              and recursive versions...
            </Text>
          </Box>
        </Box>
      </Box>

      {/* Help Footer */}
      <Box borderStyle="single" borderColor="gray" paddingX={1}>
        <Text color="gray">
          ^C Quit  ^K Command  ^\ Split  ^W Close  Tab Focus
        </Text>
      </Box>
    </Box>
  );
};
```

---

## Performance Considerations (Charm-style)

### 1. **Selective Rendering**
Only update changed components:
```typescript
const MessageList = React.memo(({ messages }) => {
  return messages.map(msg => <Message key={msg.id} {...msg} />);
});
```

### 2. **Token Batching**
Buffer streaming tokens (like Bubble Tea's Tick command):
```typescript
let buffer = '';
let timeoutId: NodeJS.Timeout;

stream.on('data', (token) => {
  buffer += token;
  
  clearTimeout(timeoutId);
  timeoutId = setTimeout(() => {
    updateUI(buffer);
    buffer = '';
  }, 50); // 50ms batching
});
```

### 3. **Viewport Culling**
Only render visible messages:
```typescript
const visibleMessages = messages.slice(scrollTop, scrollTop + viewportHeight);
```

### 4. **Request Animation Frame**
Sync with terminal refresh:
```typescript
let frame = 0;
const render = () => {
  if (frame++ % 2 === 0) { // 30fps instead of 60fps
    updateDisplay();
  }
  requestAnimationFrame(render);
};
```

---

## Testing Strategy (Charm-style)

### 1. **Component Testing**
```typescript
import { render } from 'ink-testing-library';

test('message displays correctly', () => {
  const { lastFrame } = render(
    <Message role="user" content="Hello" />
  );
  
  expect(lastFrame()).toContain('User');
  expect(lastFrame()).toContain('Hello');
});
```

### 2. **State Testing**
```typescript
test('update function handles KeyPress', () => {
  const model = { input: '' };
  const newModel = update(model, { type: 'KeyPress', key: 'a' });
  
  expect(newModel.input).toBe('a');
});
```

### 3. **Integration Testing**
```typescript
test('full message send flow', async () => {
  const { stdin, lastFrame } = render(<App />);
  
  stdin.write('Hello');
  await stdin.write('\r'); // Enter
  
  expect(lastFrame()).toContain('Hello');
});
```

---

## Conclusion & Recommendation

### **Primary Recommendation: Migrate to Ink** ⭐

**Reasons:**
1. **Mature Ecosystem**: Large collection of tested components
2. **React-Based**: Familiar to most developers, easier to maintain
3. **Charm-Compatible**: Can easily replicate Bubble Tea patterns
4. **Better DX**: Hot reload, component dev tools, testing library
5. **Active Community**: Regular updates, good documentation
6. **Focus Management**: Built-in `useFocus()` hook

### **Implementation Plan:**

**Week 1**: Core Migration
- Set up Ink renderer
- Create basic layout with panes
- Implement focus management
- Style system setup

**Week 2**: Components
- Message list with streaming
- Chat input
- Tool call cards
- Thinking stream panel

**Week 3**: Advanced Features
- Split panes
- Modal dialogs
- Context gauge
- Diff viewer

**Week 4**: Polish
- Animations
- Error states
- Keyboard shortcuts
- Documentation

### **Alternative: Stay with OpenTUI**

If native performance is critical and you're willing to build components from scratch, OpenTUI could work. But it will require significantly more effort (2-3x) to achieve the same feature set.

---

## Next Steps

1. **Decision**: Choose framework (Ink recommended)
2. **Prototype**: Build single-pane chat with chosen framework
3. **Compare**: Measure performance, DX, maintainability
4. **Commit**: Full migration or continue with OpenTUI
5. **Build**: Implement Charm-style component library

---

## References

- Ink: https://github.com/vadimdemedes/ink
- Bubble Tea: https://github.com/charmbracelet/bubbletea
- Lip Gloss: https://github.com/charmbracelet/lipgloss
- Bubbles: https://github.com/charmbracelet/bubbles
- Blessed: https://github.com/chjj/blessed
- OpenTUI: https://github.com/strickvl/opentui

---

*Last Updated: 2025-12-28*
