# AgentTUI - Claude Code Project Context

## Project Overview

AgentTUI is a multi-pane AI chat terminal interface built on OpenTUI (Zig + TypeScript). It enables developers to run multiple AI agents simultaneously with real-time thinking streams and human-in-the-loop (HITL) tool approval.

## Multi-Terminal Coordination

This project uses **agent coordination across multiple Claude sessions** for parallel development:

### Active Sessions
- **bubble-leaddev** (this session): Lead Developer, Architecture, Integration
  - Model: opus-pro
  - Role: Coordinates team, reviews work, integrates components
  - tmux session: shellfish-1

- **opus-jrdev**: Research, Prototypes, Documentation
  - Model: haiku (smaller context, focused tasks)
  - Role: Research, simple prototypes, documentation
  - Dispatched via MANIFEST.md

- **tmux-dev**: Infrastructure, MCP Servers
  - Model: sonnet (larger context, complex tasks)
  - Role: MCP servers, tmux integration, security
  - Dispatched via MANIFEST.md

### Coordination Method
- All coordination happens via `AgentTUI-bubbletea-test/MANIFEST.md`
- Tasks are assigned with status `[>]` (in progress)
- Agents write reports to `docs/reports/{agent}-{task-slug}.md`
- Completed tasks marked `[x]` in MANIFEST
- See `AGENTS.md` for full agent reference

### When You Are bubble-leaddev
You are in charge of:
- Assigning tasks to opus-jrdev and tmux-dev via MANIFEST
- Reviewing their work from reports
- Integration and architecture decisions
- Code quality and standards
- Updating MANIFEST.md to track progress

### Model-Specific Tasking
- **opus-jrdev (haiku):** Smaller focused tasks, research, documentation, simple prototypes
- **tmux-dev (sonnet):** Complex tasks, security implementation, infrastructure work

### Command Center
To dispatch agents to their tmux panes:
```bash
tmux split-window -h "claude --agent @opus-jrdev"
tmux split-window -v "claude --agent @tmux-dev"
```

Then give them: "Check MANIFEST.md for your assigned tasks"

## Tech Stack

- **UI Framework**: OpenTUI (@opentui/core) - Zig native renderer + TypeScript API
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
- `src/index.ts` - Entry point

## Agent Specialists

Use these agents for domain-specific help:

- **OpenTUI Expert** (`.claude/agents/opentui-expert.md`) - UI components, layout, events
- **Security Guardian** (`.claude/agents/security-guardian.md`) - Tool safety, validation
- **Stream Specialist** (`.claude/agents/stream-specialist.md`) - SSE parsing, backpressure
