# Agent TUI - React Ink Edition

A terminal UI application built with React Ink for managing AI coding agents with a tmux-like interface.

## Features

- **Agent List View**: Browse and manage agent configurations loaded from `~/.agents/*.yaml`
- **Agent Form**: Create and edit agent configs with tab-based field navigation
- **Status Dashboard**: Monitor active OpenCode sessions in real-time
- **Conversation View**: View message history for each session
- **SSE Integration**: Real-time updates via Server-Sent Events from OpenCode backend

## Installation

```bash
bun install
```

## Usage

Start the TUI:

```bash
bun run dev
```

Or build and run:

```bash
bun run build
bun run start
```

## Keyboard Shortcuts

### Agent List View
- `j/k` or `↑/↓` - Navigate list
- `Enter` - Edit selected agent
- `s` - Spawn agent (TODO: integration)
- `n` - Create new agent
- `/` - Filter agents
- `1` - Switch to Agent List
- `2` - Switch to Status View
- `q` - Quit

### Agent Form
- `Tab` - Next field
- `Shift+Tab` - Previous field
- `Enter` - Save (when on Save button)
- `Esc` - Cancel

### Status View
- `j/k` or `↑/↓` - Navigate sessions
- `Enter` - View conversation
- `r` - Refresh sessions
- `Esc` - Back to Agent List

### Conversation View
- `j/k` or `↑/↓` - Scroll messages
- `r` - Refresh messages
- `Esc` - Back to Status View

## Agent Configuration

Agent configs are stored as YAML files in `~/.agents/`. Each agent has:

```yaml
name: my-agent
description: A helpful coding assistant
mode: subagent
maxSteps: 25
tools:
  read: true
  edit: true
  bash: false
  write: true
  grep: true
  glob: true
  task: true
permissions:
  edit: ask
  bash: deny
systemPrompt: |
  You are a helpful coding assistant specialized in...
```

### Fields

- **name**: Unique identifier (lowercase, no spaces)
- **description**: Human-readable description
- **mode**: `subagent` or `root`
- **maxSteps**: Maximum number of steps (1-100)
- **tools**: Boolean flags for each tool
- **permissions**: `allow`, `ask`, or `deny` for edit and bash
- **systemPrompt**: Optional custom system prompt

## OpenCode Integration

The TUI connects to OpenCode backend at `http://localhost:10240` by default.

Endpoints:
- `GET /session` - List sessions
- `GET /session/{id}/message` - Get messages
- `GET /stream` - SSE stream for real-time updates

Event types:
- `session.created`
- `session.updated`
- `message.created`
- `message.updated`

## Tech Stack

- **React Ink** - Terminal UI framework
- **Zustand** - State management
- **YAML** - Config file format
- **EventSource** - SSE client
- **TypeScript** - Type safety
- **Bun** - Runtime (Node.js compatible)

## Project Structure

```
src/
├── index.tsx           # Entry point
├── App.tsx             # Main app with view routing
├── store.ts            # Zustand store
├── types.ts            # TypeScript types
├── components/
│   ├── AgentList.tsx
│   ├── AgentForm.tsx
│   ├── StatusView.tsx
│   ├── ConversationView.tsx
│   └── HelpBar.tsx
├── hooks/
│   ├── useSSE.ts       # SSE connection
│   └── useAgents.ts    # Agent management
└── utils/
    └── yaml.ts         # Config file I/O
```

## Development

Type checking:
```bash
bun run typecheck
```

Linting:
```bash
bun run lint
```

Build:
```bash
bun run build
```

## TODO

- [ ] Implement agent spawning (integration with OpenCode)
- [ ] Add agent deletion from UI
- [ ] Add help overlay (press `?`)
- [ ] Add pane splitting for multi-agent view
- [ ] Add tool call visualization in conversations
- [ ] Add filtering in Status View
- [ ] Add error handling UI
- [ ] Add agent templates
- [ ] Add export/import agents
- [ ] Add session management (create, delete)

