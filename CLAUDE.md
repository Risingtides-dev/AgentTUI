# AgentTUI - Claude Code Project Context

## Project Overview

AgentTUI is a multi-pane AI chat terminal interface built on OpenTUI (Zig + TypeScript). It enables developers to run multiple AI agents simultaneously with real-time thinking streams and human-in-the-loop (HITL) tool approval.

## Tech Stack

- **UI Framework**: OpenTUI (@opentui/core) - Zig native renderer + TypeScript API
  - **⚠️ NOTE**: See `docs/UI_INVESTIGATION_REPORT.md` for recommendation to migrate to Ink
- **State Management**: Zustand
- **Persistence**: SQLite (better-sqlite3) + in-memory hybrid
- **API**: OpenRouter (SSE streaming)
- **Language**: TypeScript (strict mode)
- **Runtime**: Bun preferred, Node.js compatible

## Architecture

### Core Concepts

1. **Panes**: Independent chat sessions that can be split horizontally/vertically
2. **Sessions**: AI conversation state with message history and context
3. **Tool Calls**: AI-requested actions requiring HITL approval
4. **Thinking Stream**: Separate display of AI reasoning tokens

### Key Components

```
src/
├── components/
│   ├── layout/      # AppShell, PaneManager, StatusBar
│   ├── chat/        # MessageList, ChatInput, StreamingText
│   ├── tools/       # ToolCallCard, ApprovalDialog
│   ├── thinking/    # ThinkingStream
│   ├── context/     # ContextGauge, FileList
│   └── diff/        # DiffViewer
├── services/
│   ├── openrouter.ts      # API client
│   ├── stream-parser.ts   # SSE parsing
│   ├── tool-executor.ts   # Sandboxed execution
│   ├── persistence.ts     # SQLite operations
│   └── security.ts        # Audit logging
├── state/
│   ├── app-state.ts       # Global state
│   ├── session-manager.ts # Stream coordination
│   └── focus-manager.ts   # Keyboard navigation
└── utils/
```

### State Structure

```typescript
interface AppState {
  panes: Map<string, PaneState>;
  focusedPaneId: string;
  layout: LayoutTree;
  config: AppConfig;
}

interface PaneState {
  id: string;
  sessionRef: string;
  viewport: MessageWindow;
}

interface AgentSession {
  id: string;
  model: string;
  messages: MessageRing; // Capped at 500
  pendingToolCalls: ToolCall[];
  streamState: StreamState;
}
```

## Security Requirements (CRITICAL)

### Tool Safety Levels

1. **ALWAYS_BLOCK**: `eval`, `rm -rf /`, `curl|bash`
2. **REQUIRE_APPROVAL**: `bash`, `write_file`, `delete_file`
3. **SANDBOXED_AUTO**: `read_file` (cwd only), `list_files` (cwd only)

### API Key Storage

- **NEVER** store in plain text config files
- Use OS Keychain (macOS/Linux/Windows)
- Load once on startup, keep in memory

### Security Logging

All tool executions logged to `~/.agenttui/security.log`:
- Tool name, args, result
- Approval status
- Timestamp, session ID

## OpenTUI Patterns

### Creating Components

```typescript
import { BoxRenderable, TextRenderable, createCliRenderer } from '@opentui/core';

const box = new BoxRenderable(renderer, {
  flexDirection: 'row',
  flexGrow: 1,
  border: true,
  borderColor: '#00AAFF',
});
```

### Focus Management

OpenTUI does NOT have built-in focus navigation. Use custom FocusManager:

```typescript
class FocusManager {
  private focusables: Renderable[] = [];
  register(component: Renderable): void;
  moveFocus(direction: 'next' | 'prev'): void;
}
```

### Streaming Updates

Batch updates for performance:

```typescript
let buffer = '';
stream.on('data', (chunk) => {
  buffer += chunk;
  if (buffer.length > 20) {
    component.content += buffer;
    component.requestRender();
    buffer = '';
  }
});
```

## Development Workflow

### Phase 0: Validation (Current)
- [ ] OpenTUI hello world
- [ ] OpenRouter streaming test
- [ ] SQLite setup
- [ ] FocusManager prototype

### Phase 1: Single Pane Chat
- [ ] Message rendering
- [ ] Chat input
- [ ] Streaming with batching

### Phase 2: Tool Calls + HITL
- [ ] Tool detection
- [ ] Approval dialog
- [ ] Sandboxed execution

### Phase 3+: See docs/ROADMAP.md

## Commands

```bash
# Development
bun run dev          # Watch mode
bun run test         # Run tests
bun run typecheck    # Type check

# Production
bun run build        # Compile
bun run start        # Run compiled
```

## Environment Variables

```bash
OPENROUTER_API_KEY=sk-or-...  # Required for API calls
AGENTTUI_DEBUG=1              # Enable debug logging
AGENTTUI_SAFE_MODE=1          # Disable all auto-approvals
```

## Key Files

- `CLAUDE.md` - This file (project context)
- `.claude/agents/` - Specialist agent prompts
- `docs/ARCHITECTURE.md` - Detailed architecture
- `docs/SECURITY.md` - Security guidelines
- `docs/UI_INVESTIGATION_REPORT.md` - ⭐ **NEW**: UI framework investigation & recommendations
- `docs/UI_MIGRATION_GUIDE.md` - Migration path from OpenTUI to Ink
- `docs/CHARM_PATTERNS.md` - Charm-style UI patterns for TypeScript
- `docs/QUICK_REFERENCE.md` - Developer cheat sheet
- `examples/ink-prototype.tsx` - Working Ink-based prototype
- `src/index.ts` - Entry point

## Agent Specialists

Use these agents for domain-specific help:

- **OpenTUI Expert** (`.claude/agents/opentui-expert.md`) - UI components, layout, events
- **Security Guardian** (`.claude/agents/security-guardian.md`) - Tool safety, validation
- **Stream Specialist** (`.claude/agents/stream-specialist.md`) - SSE parsing, backpressure
