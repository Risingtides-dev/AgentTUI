# Charm-Style UI Quick Reference

A cheat sheet for implementing Bubble Tea patterns in TypeScript with Ink.

---

## 1. The Elm Architecture Pattern

```typescript
// ✅ GOOD: Pure state updates
function update(model: Model, msg: Msg): Model {
  switch (msg.type) {
    case 'INPUT':
      return { ...model, text: model.text + msg.char };
    case 'SUBMIT':
      return { ...model, messages: [...model.messages, msg.content], text: '' };
    default:
      return model;
  }
}

// ❌ BAD: Side effects in update
function update(model: Model, msg: Msg): Model {
  if (msg.type === 'SUBMIT') {
    fetch('/api/chat', { body: msg.content }); // ❌ Side effect!
    return { ...model, text: '' };
  }
  return model;
}

// ✅ GOOD: Side effects in useEffect
const App = () => {
  const { model, dispatch } = useStore();
  
  useEffect(() => {
    if (model.pendingRequest) {
      fetch('/api/chat', { body: model.pendingRequest })
        .then(res => dispatch({ type: 'RESPONSE', data: res }));
    }
  }, [model.pendingRequest]);
};
```

**Rule**: Update functions must be **pure**. Side effects go in `useEffect`.

---

## 2. Styling Pattern (Lip Gloss)

```typescript
// ✅ GOOD: Semantic, reusable styles
const styles = {
  pane: {
    focused: { borderColor: 'green', borderStyle: 'round' },
    default: { borderColor: 'gray', borderStyle: 'round' },
  },
  message: {
    user: { color: 'green', icon: '>' },
    assistant: { color: 'blue', icon: '<' },
  },
};

<Box {...styles.pane[focused ? 'focused' : 'default']}>

// ❌ BAD: Inline styles everywhere
<Box borderColor={focused ? 'green' : 'gray'} borderStyle="round">
```

**Rule**: Define styles **once**, use **everywhere**. Name by **purpose**, not appearance.

---

## 3. Component Pattern (Bubbles)

```typescript
// ✅ GOOD: Reusable, configurable component
export const TextInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  focus?: boolean;
  placeholder?: string;
}> = ({ value, onChange, onSubmit, focus = true, placeholder = '' }) => {
  useInput((input, key) => {
    if (!focus) return;
    if (key.return) onSubmit?.(value);
    else if (key.backspace) onChange(value.slice(0, -1));
    else if (input) onChange(value + input);
  });
  
  return (
    <Box>
      <Text>{value || placeholder}</Text>
      {focus && <Text>│</Text>}
    </Box>
  );
};

// ❌ BAD: Non-reusable, tightly coupled
const App = () => {
  const [input, setInput] = useState('');
  
  useInput((i, k) => {
    if (k.return) sendMessage(); // ❌ Coupled to App logic
    else setInput(input + i);
  });
  
  return <Text>{input}</Text>;
};
```

**Rule**: Components should be **reusable** and **configurable**.

---

## 4. Key Binding Pattern

```typescript
// ✅ GOOD: Centralized key map
const keyMap = {
  quit: { keys: ['q', 'ctrl+c'], description: 'Quit' },
  send: { keys: ['enter'], description: 'Send message' },
  approve: { keys: ['y'], description: 'Approve tool' },
};

useInput((input, key) => {
  if (matches(input, key, keyMap.quit)) process.exit(0);
  if (matches(input, key, keyMap.send)) sendMessage();
  if (matches(input, key, keyMap.approve)) approveTool();
});

// ❌ BAD: Scattered key handling
useInput((input, key) => {
  if (input === 'q' || (key.ctrl && input === 'c')) process.exit(0); // ❌ Duplicated
});

// In another file...
useInput((input, key) => {
  if (input === 'q') process.exit(0); // ❌ Duplicated again!
});
```

**Rule**: Define keys **once** in a central map. Refer by **name**, not literal keys.

---

## 5. Focus Management Pattern

```typescript
// ✅ GOOD: Use Ink's built-in focus
import { useFocus, useFocusManager } from 'ink';

const Input = () => {
  const { isFocused } = useFocus();
  return <Box borderColor={isFocused ? 'green' : 'gray'}>...</Box>;
};

const App = () => {
  const { focusNext, focusPrevious } = useFocusManager();
  
  useInput((input, key) => {
    if (key.tab) focusNext();
    if (key.tab && key.shift) focusPrevious();
  });
  
  return (
    <>
      <Input />
      <Input />
    </>
  );
};

// ❌ BAD: Manual focus tracking
const [focusedIndex, setFocusedIndex] = useState(0);
const [focusables, setFocusables] = useState([]);
// ... 50 lines of manual focus logic
```

**Rule**: Use `useFocus()` and `useFocusManager()`. Don't reinvent the wheel.

---

## 6. Streaming Pattern

```typescript
// ✅ GOOD: Batched updates
useEffect(() => {
  let buffer = '';
  let timeoutId: NodeJS.Timeout;
  
  stream.on('data', (token) => {
    buffer += token;
    
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      setText(prev => prev + buffer);
      buffer = '';
    }, 50); // Batch for 50ms
  });
  
  return () => clearTimeout(timeoutId);
}, [stream]);

// ❌ BAD: Update on every token
stream.on('data', (token) => {
  setText(prev => prev + token); // ❌ Too many renders!
});
```

**Rule**: Batch rapid updates. Don't render on **every** token.

---

## 7. Layout Pattern

```typescript
// ✅ GOOD: Flexbox layout
<Box flexDirection="column" height="100%">
  <Box height={3} borderStyle="single">Header</Box>
  <Box flexGrow={1}>Content (fills remaining space)</Box>
  <Box height={3} borderStyle="single">Footer</Box>
</Box>

// ❌ BAD: Fixed heights everywhere
<Box height={50}> {/* ❌ Doesn't adapt to terminal size */}
  <Box height={3}>Header</Box>
  <Box height={44}>Content</Box>
  <Box height={3}>Footer</Box>
</Box>
```

**Rule**: Use `flexGrow` and `flexDirection`. Avoid fixed heights.

---

## 8. State Management Pattern

```typescript
// ✅ GOOD: Zustand store with pure updates
import create from 'zustand';

const useStore = create<{
  model: Model;
  dispatch: (msg: Msg) => void;
}>((set) => ({
  model: initialModel,
  dispatch: (msg) => set((state) => ({ 
    model: update(state.model, msg) 
  })),
}));

// ❌ BAD: Scattered useState
const [input, setInput] = useState('');
const [messages, setMessages] = useState([]);
const [focused, setFocused] = useState(0);
const [panes, setPanes] = useState([]);
// ... 20 more useState calls
```

**Rule**: Use Zustand for complex state. Keep useState for local UI state only.

---

## 9. Component Composition Pattern

```typescript
// ✅ GOOD: Compose small components
const MessageBubble = ({ message }) => (
  <Box flexDirection="column" marginBottom={1}>
    <MessageHeader role={message.role} timestamp={message.timestamp} />
    <MessageContent content={message.content} />
    {message.toolCall && <ToolCallCard toolCall={message.toolCall} />}
  </Box>
);

const MessageList = ({ messages }) => (
  <Box flexDirection="column">
    {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
  </Box>
);

// ❌ BAD: Monolithic component
const MessageList = ({ messages }) => (
  <Box flexDirection="column">
    {messages.map(msg => (
      <Box key={msg.id}>
        <Box>
          <Text color={msg.role === 'user' ? 'green' : 'blue'}>{msg.role}</Text>
          <Text>{formatTime(msg.timestamp)}</Text>
        </Box>
        <Box>
          <Text>{msg.content}</Text>
        </Box>
        {msg.toolCall && (
          <Box borderStyle="round" borderColor="yellow">
            <Text>{msg.toolCall.name}</Text>
            {/* ... 20 more lines */}
          </Box>
        )}
      </Box>
    ))}
  </Box>
);
```

**Rule**: Break into **small**, **named** components. Easier to test and understand.

---

## 10. Performance Pattern

```typescript
// ✅ GOOD: Memoize expensive components
const MessageList = React.memo(({ messages }) => (
  <Box flexDirection="column">
    {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
  </Box>
));

const MessageBubble = React.memo(({ message }) => (
  <Box>
    <Text>{message.content}</Text>
  </Box>
));

// ✅ GOOD: Viewport culling for long lists
const visibleMessages = messages.slice(
  scrollOffset,
  scrollOffset + viewportHeight
);

return (
  <Box flexDirection="column">
    {visibleMessages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
  </Box>
);

// ❌ BAD: Render all 1000 messages
return messages.map(msg => <MessageBubble key={msg.id} message={msg} />);
```

**Rule**: Use `React.memo()` for lists. Cull off-screen items.

---

## 11. Error Handling Pattern

```typescript
// ✅ GOOD: Graceful error display
const ErrorBoundary = ({ error, retry }) => (
  <Box flexDirection="column" borderStyle="round" borderColor="red" padding={1}>
    <Text bold color="red">⚠ Error</Text>
    <Text color="red">{error.message}</Text>
    <Box marginTop={1}>
      <Text color="gray">[R] Retry  [Q] Quit</Text>
    </Box>
  </Box>
);

useInput((input) => {
  if (input === 'r') retry();
  if (input === 'q') process.exit(1);
});

// ❌ BAD: Crash or silent failure
stream.on('error', (error) => {
  // ❌ Nothing happens, user is confused
});

// OR

stream.on('error', (error) => {
  throw error; // ❌ Crashes entire app
});
```

**Rule**: Show errors to users with **recovery options**.

---

## 12. Testing Pattern

```typescript
// ✅ GOOD: Test with ink-testing-library
import { render } from 'ink-testing-library';

test('renders user message', () => {
  const message = { id: '1', role: 'user', content: 'Hello' };
  const { lastFrame } = render(<MessageBubble message={message} />);
  
  expect(lastFrame()).toContain('user');
  expect(lastFrame()).toContain('Hello');
});

test('handles input', () => {
  const onSubmit = jest.fn();
  const { stdin } = render(<TextInput onSubmit={onSubmit} />);
  
  stdin.write('hello');
  stdin.write('\r'); // Enter
  
  expect(onSubmit).toHaveBeenCalledWith('hello');
});

// ❌ BAD: No tests
// (Just ship and hope it works)
```

**Rule**: Test components with `ink-testing-library`. Test state with unit tests.

---

## Common Patterns Cheat Sheet

### Creating a Component

```typescript
// Template
export const MyComponent: React.FC<{
  prop1: string;
  prop2?: number;
  onAction?: () => void;
}> = ({ prop1, prop2 = 0, onAction }) => {
  const [localState, setLocalState] = useState('');
  const { isFocused } = useFocus();
  
  useInput((input, key) => {
    if (!isFocused) return;
    // Handle keys
  });
  
  useEffect(() => {
    // Side effects
  }, []);
  
  return (
    <Box>
      <Text>{prop1}</Text>
    </Box>
  );
};
```

### Adding to Store

```typescript
// 1. Define message type
type Msg = 
  | { type: 'MY_ACTION'; data: string }
  | { type: 'OTHER_ACTION' };

// 2. Add to model
interface Model {
  myField: string;
}

// 3. Handle in update
function update(model: Model, msg: Msg): Model {
  switch (msg.type) {
    case 'MY_ACTION':
      return { ...model, myField: msg.data };
    default:
      return model;
  }
}

// 4. Dispatch from component
const { dispatch } = useStore();
dispatch({ type: 'MY_ACTION', data: 'value' });
```

### Adding a Key Binding

```typescript
// 1. Add to key map
export const keyMap = {
  my_action: {
    keys: ['ctrl+x'],
    description: 'Do something',
    category: 'Actions',
  },
};

// 2. Handle in component
useInput((input, key) => {
  if (matches(input, key, keyMap.my_action)) {
    doSomething();
  }
});
```

### Adding a Style

```typescript
// 1. Define in styles.ts
export const styles = {
  myComponent: {
    default: {
      borderColor: 'cyan',
      borderStyle: 'round',
    },
    active: {
      borderColor: 'green',
      borderStyle: 'round',
    },
  },
};

// 2. Use in component
<Box {...styles.myComponent[active ? 'active' : 'default']}>
```

---

## Anti-Patterns to Avoid

### ❌ Prop Drilling

```typescript
// BAD: Passing props through 5 levels
<App paneId="1" />
  <Container paneId="1" />
    <Layout paneId="1" />
      <Pane paneId="1" />
        <Messages paneId="1" />
```

**Fix**: Use Zustand store or React Context.

### ❌ God Components

```typescript
// BAD: 500-line component that does everything
const App = () => {
  // ... 500 lines of logic and rendering
};
```

**Fix**: Break into small, focused components.

### ❌ Side Effects in Render

```typescript
// BAD: Side effect during render
const App = () => {
  fetch('/api/data'); // ❌ Runs on every render!
  return <Box>...</Box>;
};
```

**Fix**: Use `useEffect`.

### ❌ Mutable State

```typescript
// BAD: Mutating state
const { model, dispatch } = useStore();
model.messages.push(newMessage); // ❌ Mutates!
```

**Fix**: Return new objects in update function.

### ❌ Inconsistent Naming

```typescript
// BAD: Mixing conventions
const handleSubmit = () => {}; // camelCase
const ProcessMessage = () => {}; // PascalCase for function
const my_var = 1; // snake_case
```

**Fix**: Pick one convention. Use PascalCase for components, camelCase for functions/variables.

---

## Checklist for New Features

- [ ] Is the update function pure?
- [ ] Are styles defined in `styles.ts`?
- [ ] Are key bindings in `keyMap`?
- [ ] Is the component reusable?
- [ ] Are there tests?
- [ ] Is it memoized if expensive?
- [ ] Does it handle errors gracefully?
- [ ] Is it accessible (keyboard-only)?
- [ ] Is it documented?

---

## Quick Wins

### 1. Add a Spinner

```typescript
import { Spinner } from './components/bubbles';
<Spinner text="Loading..." color="cyan" />
```

### 2. Add a Progress Bar

```typescript
import { ProgressBar } from './components/bubbles';
<ProgressBar percent={75} width={40} />
```

### 3. Add a Select List

```typescript
import { SelectList } from './components/bubbles';
<SelectList
  items={[{ id: '1', label: 'Option 1', value: 1 }]}
  onSelect={(item) => console.log(item)}
/>
```

### 4. Add a Text Input

```typescript
import { TextInput } from './components/bubbles';
<TextInput
  value={input}
  onChange={setInput}
  onSubmit={handleSubmit}
  placeholder="Type here..."
/>
```

---

## Resources

- **Ink Docs**: https://github.com/vadimdemedes/ink
- **Bubble Tea Docs**: https://github.com/charmbracelet/bubbletea (inspiration)
- **Lip Gloss**: https://github.com/charmbracelet/lipgloss (styling inspiration)
- **Awesome Ink**: https://github.com/vadimdemedes/awesome-ink (component list)

---

*Keep this as a reference while building!*
