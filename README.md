# 🚀 Agent TUI - React Ink Edition

A modern terminal UI application for managing AI coding agents, built with React Ink and TypeScript.

![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)

## ✨ Features

- 📝 **Agent Management** - Create, edit, and organize AI agent configurations
- 🎯 **Smart Navigation** - Keyboard-first interface with vim-like controls (j/k)
- 📊 **Session Dashboard** - Monitor active OpenCode sessions in real-time
- 💬 **Conversation Viewer** - Browse message history with full details
- 🔄 **Live Updates** - SSE integration for real-time session updates
- 🎨 **Clean UI** - Beautiful terminal interface with color-coded indicators
- ⌨️ **Tab Navigation** - Efficient form field navigation with Tab/Shift+Tab
- 🔍 **Quick Filter** - Fast agent filtering with `/` command
- 📦 **File-Based Config** - YAML agent configs in `~/.agents/`

## 🎬 Quick Start

### Prerequisites

- Node.js 20+ or Bun 1.0+
- Terminal with raw mode support (iTerm2, Terminal.app, etc.)

### Installation

```bash
# Clone and navigate to project
cd /path/to/AgentTUI/mqh

# Install dependencies
bun install
# or
npm install

# Run the TUI
bun src/index.tsx
# or
npm run dev
```

### First Steps

1. **View Agents**: The app starts in Agent List view
2. **Create Agent**: Press `n` to create your first agent
3. **Edit Agent**: Navigate with `j/k`, press Enter to edit
4. **View Sessions**: Press `2` to see OpenCode sessions
5. **Quit**: Press `q` to exit

## 📚 Documentation

- [**README-ink.md**](README-ink.md) - Detailed features and usage
- [**DEVELOPMENT.md**](DEVELOPMENT.md) - Architecture and development guide
- [**SHORTCUTS.md**](SHORTCUTS.md) - Complete keyboard reference
- [**TROUBLESHOOTING.md**](TROUBLESHOOTING.md) - Common issues and solutions
- [**IMPLEMENTATION-SUMMARY.md**](IMPLEMENTATION-SUMMARY.md) - What was built

## ⌨️ Key Shortcuts

```
j/k or ↑/↓  Navigate lists
Enter       Select/Edit
Tab         Next field (in forms)
Esc         Cancel/Back
q           Quit
1           Agent List
2           Status Dashboard
/           Filter agents
s           Spawn agent
n           New agent
r           Refresh
```

See [SHORTCUTS.md](SHORTCUTS.md) for complete reference.

## 🔧 Configuration

### Agent Config Format

Agents are defined in `~/.agents/{name}.yaml`:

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
  You are a helpful coding assistant.
```

### Sample Agents

Three sample agents are included:

- **example-agent** - General purpose (25 steps, 6 tools)
- **research-agent** - Read-only specialist (15 steps, 4 tools)
- **builder-agent** - Full access developer (50 steps, 7 tools)

View them: `bun run agents:list`

## 🏗️ Architecture

```
src/
├── index.tsx              # Entry point
├── App.tsx                # View routing
├── store.ts               # Zustand state
├── types.ts               # TypeScript types
├── components/
│   ├── AgentList.tsx     # Agent list view
│   ├── AgentForm.tsx     # Create/edit form
│   ├── StatusView.tsx    # Session dashboard
│   ├── ConversationView.tsx # Message viewer
│   └── HelpBar.tsx       # Keyboard shortcuts
├── hooks/
│   ├── useSSE.ts         # SSE connection
│   └── useAgents.ts      # Agent CRUD
└── utils/
    └── yaml.ts           # Config I/O
```

## 🔌 OpenCode Integration

Connects to OpenCode backend at `http://localhost:10240`:

- `GET /session` - List sessions
- `GET /session/{id}/message` - Get messages
- `GET /stream` - SSE for real-time updates

Events: `session.created`, `session.updated`, `message.created`, `message.updated`

## 🧪 Development

```bash
# Type check
bun run typecheck

# Lint
bun run lint

# Build
bun run build

# Run built version
bun run start
```

## 📦 Tech Stack

- **React Ink** - Terminal React renderer
- **TypeScript** - Type safety
- **Zustand** - State management
- **EventSource** - SSE client
- **YAML** - Config format
- **Bun/Node.js** - Runtime

## 🎯 Use Cases

1. **Agent Development** - Create and test agent configurations
2. **Session Monitoring** - Track multiple AI sessions
3. **Conversation Review** - Browse message history
4. **Config Management** - Organize agent configs as YAML files
5. **Real-time Updates** - Monitor agent activity live

## 🤝 Contributing

See [DEVELOPMENT.md](DEVELOPMENT.md) for:
- Architecture details
- Component patterns
- State management
- Adding new features

## 📝 Scripts

```bash
bun run dev              # Start TUI (Bun)
bun run dev:node         # Start TUI (Node)
bun run build            # Compile TypeScript
bun run start            # Run compiled version
bun run typecheck        # Type checking
bun run lint             # Linting
bun run clean            # Clean dist/
bun run agents:list      # List agent configs
bun run agents:example   # View example config
```

## 🐛 Troubleshooting

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for solutions to common issues:

- Application won't start
- No agents showing
- OpenCode connection issues
- Keyboard input not working
- Form validation errors

## 📊 Project Stats

- **Lines of Code**: ~1,176
- **Components**: 5
- **Hooks**: 2
- **Views**: 4
- **Features**: All requested ✅

## 🎨 Screenshots

```
┌─────────────────────────────────────────────┐
│  Agent Configurations (3)                   │
│                                             │
│  ▶ example-agent (25 steps, 6 tools)       │
│    A helpful coding assistant               │
│                                             │
│    research-agent (15 steps, 4 tools)      │
│    Research specialist                      │
│                                             │
│    builder-agent (50 steps, 7 tools)       │
│    Implementation specialist                │
│                                             │
├─────────────────────────────────────────────┤
│ j/k navigate  Enter edit  s spawn          │
│ OpenCode: ● connected                       │
└─────────────────────────────────────────────┘
```

## 🚀 What's Next

- [ ] Implement agent spawning (OpenCode API integration)
- [ ] Add help overlay (press `?`)
- [ ] Session creation/deletion
- [ ] Tool call approval flow
- [ ] Pane splitting for multi-agent view
- [ ] Agent templates
- [ ] Export/import agents

## 📄 License

MIT License - see LICENSE file for details

## 👤 Author

**risingtidesdev**

## 🙏 Acknowledgments

- React Ink team for the excellent framework
- OpenCode team for the backend API
- All the open source dependencies

---

**Ready to manage your AI agents in style!** 🎉

Start now: `bun src/index.tsx`

