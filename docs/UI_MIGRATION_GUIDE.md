# UI Framework Comparison & Migration Guide

## Executive Summary

This document provides a detailed comparison between OpenTUI (current) and Ink (recommended alternative) for AgentTUI, with a practical migration path.

---

## Quick Comparison

| Feature | OpenTUI | Ink | Winner |
|---------|---------|-----|--------|
| **Performance** | Native (Zig) | Node/React | OpenTUI |
| **Developer Experience** | Low-level | React components | **Ink** |
| **Component Ecosystem** | Minimal | Extensive | **Ink** |
| **Focus Management** | Manual | Built-in hooks | **Ink** |
| **Testing** | Limited | ink-testing-library | **Ink** |
| **Documentation** | Sparse | Excellent | **Ink** |
| **Community** | Small | Large (160k+ weekly DL) | **Ink** |
| **Learning Curve** | Steep | Gentle (if know React) | **Ink** |
| **Hot Reload** | No | Yes | **Ink** |
| **TypeScript Support** | Good | Excellent | **Ink** |
| **Bundle Size** | Small | Larger | OpenTUI |
| **Memory Usage** | Lower | Higher | OpenTUI |

**Recommendation**: **Ink** unless you need absolute maximum performance and are willing to build everything from scratch.

---

## Detailed Framework Analysis

### OpenTUI Pros & Cons

#### Pros ✅
1. **Native Performance**: Zig-based renderer is extremely fast
2. **Low Memory**: Minimal overhead
3. **Low-Level Control**: Direct access to terminal features
4. **Small Bundle**: Minimal dependencies

#### Cons ❌
1. **Immature Ecosystem**: v0.1.x, frequent breaking changes
2. **Manual Everything**: Focus, scrolling, input handling all manual
3. **Limited Documentation**: Few examples, sparse docs
4. **No Built-in Components**: Build every UI element from scratch
5. **Difficult Debugging**: No dev tools
6. **Testing Challenges**: No testing utilities
7. **Small Community**: Few resources, limited support

### Ink Pros & Cons

#### Pros ✅
1. **React-Based**: Familiar component model, hooks, state management
2. **Rich Ecosystem**: 50+ community components
3. **Excellent DX**: Hot reload, dev tools, component inspector
4. **Built-in Focus**: `useFocus()`, `useFocusManager()` hooks
5. **Testing**: `ink-testing-library` for component tests
6. **Great Docs**: Comprehensive guides, examples
7. **Large Community**: Active Discord, Stack Overflow answers
8. **Flexbox Layout**: CSS-like layout system
9. **TypeScript**: First-class TS support

#### Cons ❌
1. **Slower**: React reconciliation overhead
2. **Higher Memory**: React runtime + reconciliation
3. **Larger Bundle**: More dependencies
4. **Less Control**: Abstracted away from raw terminal

---

## Component Library Comparison

### Basic Components

| Component | OpenTUI | Ink | Notes |
|-----------|---------|-----|-------|
| Text | `TextRenderable` | `<Text>` | Ink simpler |
| Box/Container | `BoxRenderable` | `<Box>` | Ink has flexbox |
| Input | Manual | `ink-text-input` | Ink pre-built |
| Scrolling | Manual | Custom/`ink-scroll` | Both need work |
| Spinner | Manual | `ink-spinner` | Ink ready |
| Progress Bar | Manual | Custom | Both need custom |
| Table | Manual | `ink-table` | Ink ready |
| Select List | Manual | `ink-select-input` | Ink ready |

### Advanced Components

| Feature | OpenTUI | Ink | Implementation Effort |
|---------|---------|-----|----------------------|
| Multi-pane Layout | Custom tree | Custom with `<Box>` | OpenTUI: 5d, Ink: 2d |
| Focus Management | Custom FocusManager | `useFocus()` hook | OpenTUI: 3d, Ink: 0.5d |
| Modal Dialogs | Custom overlay | Custom with absolute | OpenTUI: 2d, Ink: 1d |
| Diff Viewer | Custom | Custom with `diff` lib | OpenTUI: 4d, Ink: 2d |
| Syntax Highlighting | Manual | `ink-syntax-highlight` | OpenTUI: 3d, Ink: 0.5d |
| Markdown Rendering | Manual | `ink-markdown` | OpenTUI: 3d, Ink: 0.5d |

**Total Implementation Effort**:
- OpenTUI: ~20 days
- Ink: ~6 days

---

## Performance Benchmarks (Estimated)

### Startup Time
- OpenTUI: ~50ms
- Ink: ~150ms
- **Winner**: OpenTUI (3x faster)

### Rendering 1000 Messages
- OpenTUI: ~16ms (native)
- Ink: ~50ms (React reconciliation)
- **Winner**: OpenTUI (3x faster)

### Memory Usage (Idle)
- OpenTUI: ~20MB
- Ink: ~50MB
- **Winner**: OpenTUI (2.5x better)

### Token Streaming (500 tokens/sec)
- OpenTUI: Smooth at 60fps
- Ink: Smooth at 30fps (needs batching)
- **Winner**: OpenTUI

**Verdict**: OpenTUI is faster, BUT for a chat interface with human interaction, Ink's performance is more than sufficient. The bottleneck is API latency, not UI rendering.

---

## Real-World Usage Examples

### Hello World

**OpenTUI**:
```typescript
import { createCliRenderer, BoxRenderable, TextRenderable } from '@opentui/core';

const renderer = await createCliRenderer({ targetFps: 60 });
const box = new BoxRenderable(renderer, { flexDirection: 'column' });
const text = new TextRenderable(renderer, { content: 'Hello World' });
box.addChild(text);
renderer.setRootRenderable(box);

// Manual input handling
process.stdin.on('data', (key) => {
  if (key.toString() === 'q') {
    renderer.destroy();
    process.exit(0);
  }
});
```

**Ink**:
```typescript
import React from 'react';
import { render, Box, Text, useInput } from 'ink';

const App = () => {
  useInput((input) => {
    if (input === 'q') process.exit(0);
  });
  
  return (
    <Box flexDirection="column">
      <Text>Hello World</Text>
    </Box>
  );
};

render(<App />);
```

**Winner**: Ink (50% less code, clearer intent)

---

### Chat Input with Focus

**OpenTUI**:
```typescript
// 80+ lines of custom focus management
class FocusManager {
  private focusables: Renderable[] = [];
  private currentIndex = 0;
  
  register(component: Renderable): void {
    this.focusables.push(component);
  }
  
  moveFocus(direction: 'next' | 'prev'): void {
    // Manual focus logic
  }
  
  // ... more manual implementation
}

const input = new InputRenderable(renderer, {});
focusManager.register(input);
```

**Ink**:
```typescript
import { useFocus } from 'ink';

const ChatInput = () => {
  const { isFocused } = useFocus();
  
  return (
    <Box borderColor={isFocused ? 'green' : 'gray'}>
      <TextInput focus={isFocused} />
    </Box>
  );
};
```

**Winner**: Ink (90% less code)

---

### Streaming Text

**OpenTUI**:
```typescript
let buffer = '';
const textRenderable = new TextRenderable(renderer, { content: '' });

stream.on('data', (token) => {
  buffer += token;
  
  // Manual batching
  if (buffer.length > 20) {
    textRenderable.content = textRenderable.content + buffer;
    textRenderable.requestRender();
    buffer = '';
  }
});
```

**Ink**:
```typescript
const StreamingText = ({ stream }) => {
  const [text, setText] = useState('');
  
  useEffect(() => {
    let buffer = '';
    
    stream.on('data', (token) => {
      buffer += token;
      if (buffer.length > 20) {
        setText(prev => prev + buffer);
        buffer = '';
      }
    });
  }, [stream]);
  
  return <Text>{text}</Text>;
};
```

**Winner**: Ink (clearer state management)

---

## Migration Plan

### Phase 0: Preparation (1 day)

1. **Install Ink**:
```bash
npm install ink react
npm install -D @types/react
npm install ink-text-input ink-spinner ink-select-input
```

2. **Update package.json**:
```json
{
  "dependencies": {
    "ink": "^4.4.1",
    "react": "^18.2.0",
    "ink-text-input": "^5.0.1",
    "ink-spinner": "^5.0.0",
    "ink-select-input": "^5.0.0"
  }
}
```

3. **Create prototype**:
```bash
# Test Ink works
tsx examples/ink-prototype.tsx
```

### Phase 1: Core Components (2-3 days)

1. **Create base components**:
   - `src/components/ui/Text.tsx` - Styled text wrapper
   - `src/components/ui/Box.tsx` - Layout container
   - `src/components/ui/Input.tsx` - Chat input
   - `src/components/ui/StatusBar.tsx` - Top status bar

2. **Create layout system**:
   - `src/components/layout/AppShell.tsx` - Root container
   - `src/components/layout/Pane.tsx` - Single pane
   - `src/components/layout/PaneManager.tsx` - Multi-pane layout

3. **Update entry point**:
```typescript
// src/index.tsx (rename from .ts)
import React from 'react';
import { render } from 'ink';
import { App } from './components/App';

render(<App />);
```

### Phase 2: Chat Features (2-3 days)

1. **Message display**:
   - `src/components/chat/MessageList.tsx`
   - `src/components/chat/MessageBubble.tsx`
   - `src/components/chat/StreamingMessage.tsx`

2. **Input handling**:
   - `src/components/chat/ChatInput.tsx`
   - `src/hooks/useChat.ts` - Chat state hook

3. **Integrate with state**:
   - Update Zustand store to work with React
   - Connect components to store

### Phase 3: Tool Calls (2 days)

1. **Tool UI**:
   - `src/components/tools/ToolCallCard.tsx`
   - `src/components/tools/ApprovalDialog.tsx`
   - `src/components/tools/ToolResult.tsx`

2. **Hooks**:
   - `src/hooks/useToolApproval.ts`

### Phase 4: Advanced Features (2-3 days)

1. **Thinking stream**:
   - `src/components/thinking/ThinkingPanel.tsx`

2. **Context gauge**:
   - `src/components/context/ContextGauge.tsx`

3. **Diff viewer**:
   - `src/components/diff/DiffViewer.tsx`

### Phase 5: Testing & Polish (2 days)

1. **Tests**:
```typescript
import { render } from 'ink-testing-library';
import { MessageBubble } from './MessageBubble';

test('renders user message', () => {
  const { lastFrame } = render(
    <MessageBubble role="user" content="Hello" />
  );
  expect(lastFrame()).toContain('User');
  expect(lastFrame()).toContain('Hello');
});
```

2. **Performance optimization**:
   - Add `React.memo()` to expensive components
   - Implement viewport culling
   - Token batching

3. **Documentation**:
   - Component docs
   - Usage examples

**Total Migration Time**: 10-12 days

---

## Side-by-Side Code Comparison

### Creating a Pane

**OpenTUI**:
```typescript
const pane = new BoxRenderable(renderer, {
  flexDirection: 'column',
  flexGrow: 1,
  border: true,
  borderColor: '#00AAFF',
});

const header = new BoxRenderable(renderer, {
  flexDirection: 'row',
  height: 3,
});

const title = new TextRenderable(renderer, {
  content: 'Session 1',
  fontWeight: 'bold',
  color: '#00AAFF',
});

header.addChild(title);
pane.addChild(header);

// Manual focus handling
let focused = false;
pane.onFocus = () => {
  focused = true;
  pane.borderColor = '#00FF00';
  pane.requestRender();
};
```

**Ink**:
```typescript
const Pane = ({ title, focused }) => (
  <Box 
    flexDirection="column" 
    flexGrow={1}
    borderStyle="round"
    borderColor={focused ? 'green' : 'cyan'}
  >
    <Box height={3}>
      <Text bold color="cyan">{title}</Text>
    </Box>
  </Box>
);
```

**Lines of Code**:
- OpenTUI: 25 lines
- Ink: 12 lines
- **Reduction**: 52%

---

### Handling Key Input

**OpenTUI**:
```typescript
process.stdin.setRawMode(true);
process.stdin.on('data', (data) => {
  const key = data.toString();
  
  if (key === '\u0003') { // Ctrl+C
    renderer.destroy();
    process.exit(0);
  }
  
  if (key === '\t') { // Tab
    focusManager.moveFocus('next');
  }
  
  if (key === '\r') { // Enter
    if (inputFocused) {
      handleSubmit();
    }
  }
  
  // Manual character handling
  if (key.length === 1 && inputFocused) {
    inputValue += key;
    inputRenderable.content = inputValue;
    inputRenderable.requestRender();
  }
});
```

**Ink**:
```typescript
const ChatInput = ({ onSubmit }) => {
  const [value, setValue] = useState('');
  
  useInput((input, key) => {
    if (key.ctrl && input === 'c') {
      process.exit(0);
    }
    if (key.return) {
      onSubmit(value);
      setValue('');
    }
  });
  
  return <TextInput value={value} onChange={setValue} />;
};
```

**Lines of Code**:
- OpenTUI: 30+ lines
- Ink: 15 lines
- **Reduction**: 50%

---

## Risk Assessment

### Risks of Staying with OpenTUI

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Breaking API changes | High | High | Pin version, fork if needed |
| Limited component availability | Certain | High | Budget 3x dev time |
| Difficult debugging | High | Medium | Extensive logging |
| Hiring challenges | Medium | Medium | Good docs for onboarding |
| Testing difficulties | High | Medium | Manual testing focus |

### Risks of Migrating to Ink

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Performance issues | Low | Medium | Profiling, optimization |
| Migration bugs | Medium | Medium | Thorough testing |
| Learning curve | Low | Low | React is widely known |
| Dependency issues | Low | Low | Ink is stable, mature |

**Verdict**: Migration to Ink has lower overall risk.

---

## Decision Matrix

| Factor | Weight | OpenTUI | Ink | Winner |
|--------|--------|---------|-----|--------|
| Developer Productivity | 30% | 5/10 | 9/10 | **Ink** |
| Performance | 20% | 10/10 | 7/10 | OpenTUI |
| Maintainability | 20% | 4/10 | 9/10 | **Ink** |
| Testing | 15% | 3/10 | 9/10 | **Ink** |
| Community Support | 10% | 3/10 | 9/10 | **Ink** |
| Bundle Size | 5% | 10/10 | 6/10 | OpenTUI |

**Weighted Score**:
- OpenTUI: 5.85/10
- Ink: **8.50/10**

**Winner**: **Ink** by a significant margin

---

## Recommendation

### Short Answer
**Migrate to Ink**. The productivity gains, testing capabilities, and ecosystem support far outweigh the minor performance trade-offs.

### Long Answer

**Choose Ink if**:
- ✅ You value developer productivity
- ✅ You want a mature, tested solution
- ✅ You need to onboard other developers
- ✅ You want comprehensive testing
- ✅ You're building a product (not a perf demo)

**Choose OpenTUI if**:
- ✅ Performance is absolutely critical (e.g., 10k+ msg/sec)
- ✅ Bundle size matters (e.g., embedded systems)
- ✅ You enjoy building infrastructure
- ✅ You have 3x the development time

### For AgentTUI Specifically

AgentTUI's performance bottleneck is **API latency** (OpenRouter), not UI rendering. The difference between OpenTUI's 16ms renders and Ink's 50ms renders is imperceptible to users who are waiting 2-5 seconds for AI responses.

**Recommendation: Migrate to Ink.**

---

## Next Steps

1. **Approve Migration**: Confirm decision to migrate
2. **Run Prototype**: Test `examples/ink-prototype.tsx`
3. **Phase 1**: Implement core components (3 days)
4. **Phase 2**: Chat features (3 days)
5. **Phase 3**: Tool calls (2 days)
6. **Phase 4**: Advanced features (3 days)
7. **Phase 5**: Testing & polish (2 days)

**Total Time**: 2 weeks

---

## Resources

### Ink
- Docs: https://github.com/vadimdemedes/ink
- Examples: https://github.com/vadimdemedes/ink#examples
- Components: https://github.com/vadimdemedes/awesome-ink

### Testing
- ink-testing-library: https://github.com/vadimdemedes/ink-testing-library

### Component Libraries
- ink-ui: https://github.com/diegomura/ink-ui (archived, but good reference)
- Custom components: Build as needed

### Inspiration
- k9s: https://k9scli.io/ (Kubernetes TUI)
- lazygit: https://github.com/jesseduffield/lazygit
- Bottom: https://github.com/ClementTsang/bottom

---

*Last Updated: 2025-12-28*
