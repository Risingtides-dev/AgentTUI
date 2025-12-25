# AgentTUI Architecture

## Overview

AgentTUI is a multi-pane AI chat terminal interface built on OpenTUI (Zig + TypeScript). It enables developers to run multiple AI agents simultaneously with real-time thinking streams and human-in-the-loop (HITL) tool approval.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           AgentTUI                                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │   Pane Manager   │  │  Session Manager │  │  Focus Manager   │  │
│  │  (Layout Tree)   │  │  (Ring Buffers)  │  │  (Tab/Arrow Nav) │  │
│  └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘  │
│           │                      │                     │            │
│  ┌────────┴─────────────────────┴─────────────────────┴─────────┐  │
│  │                        Zustand Store                          │  │
│  │  • panes: Map<PaneId, PaneState>                             │  │
│  │  • sessions: Map<SessionId, AgentSession>                     │  │
│  │  • layout: LayoutNode (binary tree)                          │  │
│  │  • config: AppConfig                                          │  │
│  └──────────────────────────────┬───────────────────────────────┘  │
│                                 │                                   │
│  ┌──────────────────────────────┴───────────────────────────────┐  │
│  │                      OpenTUI Renderer                         │  │
│  │  • BoxRenderable (flexbox containers)                         │  │
│  │  • ScrollBoxRenderable (virtualized lists)                    │  │
│  │  • TextRenderable, InputRenderable                            │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
├─────────────────────────────────────────────────────────────────────┤
│                          Services Layer                              │
│                                                                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────────┐ │
│  │ OpenRouter  │  │   Stream    │  │    Tool     │  │ Persistence│ │
│  │   Client    │  │   Parser    │  │  Executor   │  │  (SQLite)  │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └────────────┘ │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Core Concepts

### 1. Panes

Independent visual containers that can be split horizontally or vertically.

```typescript
interface PaneState {
  id: string;
  sessionId: string;     // Links to AgentSession
  title: string;
  isFocused: boolean;
  viewport: ViewportState;
}
```

**Layout Tree**: Binary tree structure for split panes

```
        [Split H]
        /        \
    [Pane A]   [Split V]
               /        \
           [Pane B]  [Pane C]
```

### 2. Sessions

Each pane has an associated AgentSession managing conversation state.

```typescript
interface AgentSession {
  id: string;
  model: string;
  messages: Message[];        // Capped at 500 (ring buffer)
  pendingToolCalls: ToolCall[];
  streamState: StreamState;
}
```

**Ring Buffer**: Messages use a fixed-size circular buffer to prevent memory growth.

### 3. Tool Calls

AI-requested actions requiring HITL approval.

```
┌──────────────────────────────────────┐
│  Tool Call: write_file               │
│  ─────────────────────────────────── │
│  1. path: /src/utils.ts              │
│  2. content: "export const..."       │
│  ─────────────────────────────────── │
│  Risk: MEDIUM                        │
│  [Approve]  [Reject]  [Diff View]    │
└──────────────────────────────────────┘
```

### 4. Thinking Stream

Separate display of AI reasoning tokens (Claude extended thinking).

```
┌─────────────────────┐
│ 💭 Thinking...      │
│ ─────────────────── │
│ Let me analyze the  │
│ code structure...   │
│ The function needs  │
│ to handle edge...   │
└─────────────────────┘
```

## Data Flow

### Message Send Flow

```
User Input → Pane → Session → OpenRouter API → Stream Parser
                                                    ↓
                              ← Token Batching ← SSE Events
                                    ↓
                              UI Update (60fps)
```

### Tool Approval Flow

```
Stream → Tool Call Detected → Pending Queue → HITL Dialog
                                                  ↓
                              ← Executor ← User Decision
                                    ↓
                              Tool Result → Continue Stream
```

## State Management

### Zustand Store Structure

```typescript
interface AppState {
  // Core state
  panes: Map<string, PaneState>;
  sessions: Map<string, AgentSession>;
  layout: LayoutNode;
  focusedPaneId: string | null;

  // Config
  config: AppConfig;

  // Actions
  createPane: () => string;
  splitPane: (paneId: string, direction: 'h' | 'v') => void;
  closePane: (paneId: string) => void;
  sendMessage: (paneId: string, content: string) => Promise<void>;
  approveToolCall: (toolCallId: string) => Promise<void>;
  rejectToolCall: (toolCallId: string) => void;
}
```

### Persistence Strategy

- **In-Memory**: Active sessions, stream state, UI state
- **SQLite**: Message history, tool call logs, user preferences
- **Hybrid**: Hot data in memory, cold data on disk

```sql
-- Core tables
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  model TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  session_id TEXT REFERENCES sessions(id),
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  thinking TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tool_calls (
  id TEXT PRIMARY KEY,
  message_id TEXT REFERENCES messages(id),
  name TEXT NOT NULL,
  arguments TEXT NOT NULL,
  status TEXT NOT NULL,
  result TEXT,
  approved_at DATETIME
);
```

## Component Hierarchy

```
AppShell
├── StatusBar (title, session info)
├── PaneContainer
│   └── [Recursive PaneSplit | Pane]
│       └── Pane
│           ├── PaneHeader (model, title)
│           ├── MessageList (ScrollBox)
│           │   ├── MessageBubble
│           │   │   ├── RoleBadge
│           │   │   ├── ContentRenderer
│           │   │   └── ToolCallCard[]
│           │   └── StreamingMessage
│           │       ├── ThinkingStream
│           │       └── ContentStream
│           └── ChatInput
├── ToolApprovalModal (absolute positioned)
└── CommandPalette (Ctrl+K)
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Tab` | Next focusable element |
| `Shift+Tab` | Previous focusable element |
| `Ctrl+\` | Split pane vertically |
| `Ctrl+-` | Split pane horizontally |
| `Ctrl+W` | Close current pane |
| `Ctrl+←/→` | Navigate between panes |
| `Ctrl+K` | Command palette |
| `Enter` | Send message / Approve |
| `Escape` | Cancel / Reject |

## Performance Considerations

1. **Token Batching**: Buffer 20+ chars before UI update
2. **Viewport Culling**: Only render visible messages
3. **Ring Buffers**: Cap messages at 500 per session
4. **requestAnimationFrame**: Sync with 60fps display
5. **Lazy Loading**: Load message history on scroll

## Security Architecture

See [SECURITY.md](./SECURITY.md) for detailed security requirements.

Key points:
- 3-tier tool safety levels
- Path sandboxing (cwd only)
- API key in OS Keychain
- Audit logging for all tool executions
