# AgentTUI

**Multi-pane AI chat terminal interface with human-in-the-loop tool approval**

A modern terminal UI for running multiple AI agents simultaneously with real-time thinking streams, tool call management, and beautiful Charm-inspired design.

---

## 🚨 Important: UI Investigation Complete

**A comprehensive UI investigation has been completed** (December 28, 2025). Key recommendation: **Migrate from OpenTUI to Ink**.

📖 **Read the investigation**: [`docs/UI_INVESTIGATION_REPORT.md`](docs/UI_INVESTIGATION_REPORT.md)

**Key Findings**:
- ✅ Ink saves 66% development time (13 days)
- ✅ Better maintainability with React patterns
- ✅ Rich ecosystem of 50+ components
- ✅ Working prototype demonstrates viability

**Quick Start**:
```bash
# See the future: Run the Ink prototype
npm install
npm install -g tsx
tsx examples/ink-prototype.tsx
```

---

## 📚 Documentation

### Investigation Documents (NEW)
- 📊 **[UI Investigation Report](docs/UI_INVESTIGATION_REPORT.md)** - Executive summary & recommendations
- 📘 **[UI Investigation Details](docs/UI_INVESTIGATION.md)** - Comprehensive framework analysis
- 🗺️ **[Migration Guide](docs/UI_MIGRATION_GUIDE.md)** - Step-by-step migration path
- 🎨 **[Charm Patterns](docs/CHARM_PATTERNS.md)** - Bubble Tea patterns in TypeScript
- ⚡ **[Quick Reference](docs/QUICK_REFERENCE.md)** - Developer cheat sheet

### Core Documentation
- 🏗️ **[Architecture](docs/ARCHITECTURE.md)** - System design
- 🔒 **[Security](docs/SECURITY.md)** - Security guidelines
- 🗺️ **[Roadmap](docs/ROADMAP.md)** - Development phases

### Examples
- 💻 **[Ink Prototype](examples/ink-prototype.tsx)** - Working demo of recommended UI
- 🧪 **[Test Files](examples/)** - Various validation tests

---

## 🎯 Project Status

**Phase**: 0 (Validation / Planning)

**What Exists**:
- ✅ Solid type definitions
- ✅ Architecture documentation
- ✅ Security planning
- ✅ UI investigation complete
- ✅ Working Ink prototype

**What's Next**:
1. Decide on UI framework (Ink recommended)
2. Implement core components
3. Build chat interface
4. Add tool approval system

---

## 🚀 Quick Start

### Run the Prototype

```bash
# Install dependencies
npm install

# Run Ink prototype (recommended UI)
npm install -g tsx
tsx examples/ink-prototype.tsx
```

### Development

```bash
# Watch mode
npm run dev

# Type check
npm run typecheck

# Build
npm run build

# Run built version
npm start
```

---

## 🏗️ Architecture

### Core Concepts

1. **Panes**: Split terminal into independent chat sessions
2. **Sessions**: AI conversation state with message history
3. **Tool Calls**: AI-requested actions requiring human approval
4. **Thinking Stream**: Separate display of AI reasoning

### Tech Stack (Recommended)

- **UI**: Ink (React for CLIs) - [See investigation](docs/UI_INVESTIGATION_REPORT.md)
- **State**: Zustand
- **Storage**: SQLite + in-memory
- **API**: OpenRouter (SSE streaming)
- **Language**: TypeScript (strict mode)

---

## 🎨 UI Vision

Inspired by Charm's [Bubble Tea](https://github.com/charmbracelet/bubbletea) ecosystem:

```
┌─────────────────────────────────────────────────────────────┐
│ AgentTUI | claude-3.5-sonnet | ● Connected | Ctx: 4.2K/200K │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────────────┐ ┌─────────────────────┐            │
│ │ Main Session        │ │ 💭 Thinking         │            │
│ │                     │ │                     │            │
│ │ > User: Implement...│ │ Let me analyze...   │            │
│ │                     │ │ A binary search...  │            │
│ │ < Assistant: I'll...│ │                     │            │
│ │   ┌──────────────┐  │ │                     │            │
│ │   │ ⏳ Tool Call │  │ │                     │            │
│ │   │ write_file   │  │ │                     │            │
│ │   │ MEDIUM RISK  │  │ │                     │            │
│ │   │ [Y] [N] [D]  │  │ │                     │            │
│ │   └──────────────┘  │ │                     │            │
│ │                     │ │                     │            │
│ │ > _                 │ │                     │            │
│ └─────────────────────┘ └─────────────────────┘            │
├─────────────────────────────────────────────────────────────┤
│ ^C Quit  Tab Focus  ^K Command  ^\ Split  ^T Thinking      │
└─────────────────────────────────────────────────────────────┘
```

See the prototype: `tsx examples/ink-prototype.tsx`

---

## 🔒 Security

AgentTUI implements defense-in-depth for AI tool execution:

- **3-tier safety levels**: Always Block → Require Approval → Sandboxed Auto
- **Path sandboxing**: All file operations restricted to current directory
- **Pattern blocking**: Dangerous commands (`rm -rf /`, `curl|bash`) blocked
- **Audit logging**: All tool executions logged to `~/.agenttui/security.log`

See: [docs/SECURITY.md](docs/SECURITY.md)

---

## 🧪 Examples

### Test OpenRouter Streaming
```bash
export OPENROUTER_API_KEY=sk-or-...
tsx examples/stream-test.ts
```

### Test SQLite
```bash
tsx examples/sqlite-test.ts
```

### Test Focus Management
```bash
tsx examples/focus-test.ts
```

---

## 📖 Development Guide

### Adding a New Feature

1. **Read**: [`docs/QUICK_REFERENCE.md`](docs/QUICK_REFERENCE.md) for patterns
2. **Design**: Follow Elm Architecture (Model-Update-View)
3. **Build**: Create reusable components in `src/components/`
4. **Test**: Use `ink-testing-library`
5. **Document**: Update relevant docs

### Code Style

- **Components**: PascalCase, pure functions
- **Functions**: camelCase
- **State**: Immutable updates only
- **Styles**: Semantic naming (purpose, not appearance)
- **Keys**: Centralized in `keyMap`

See: [`docs/QUICK_REFERENCE.md`](docs/QUICK_REFERENCE.md)

---

## 🛠️ Tech Details

### Environment Variables

```bash
# Required
OPENROUTER_API_KEY=sk-or-...

# Optional
AGENTTUI_DEBUG=1           # Enable debug logging
AGENTTUI_SAFE_MODE=1       # Disable all auto-approvals
```

### System Requirements

- Node.js ≥20.0.0 (or Bun ≥1.0.0)
- Terminal with TrueColor support
- 50MB+ RAM
- Linux, macOS, or Windows

---

## 📜 License

MIT

---

## 🤝 Contributing

This project is in early development. Major architectural decisions (like UI framework choice) are being made now.

**Current Focus**: 
1. Review UI investigation: [`docs/UI_INVESTIGATION_REPORT.md`](docs/UI_INVESTIGATION_REPORT.md)
2. Test Ink prototype: `tsx examples/ink-prototype.tsx`
3. Provide feedback on approach

---

## 🙏 Acknowledgments

- [Charm](https://charm.sh/) - Inspiration for UI/UX patterns
- [OpenTUI](https://github.com/strickvl/opentui) - Initial UI exploration
- [Ink](https://github.com/vadimdemedes/ink) - Recommended UI framework
- [OpenRouter](https://openrouter.ai/) - Multi-model API access

---

## 📞 Support

- 📖 Documentation: [`docs/`](docs/)
- 💬 Issues: [GitHub Issues](https://github.com/risingtidesdev/AgentTUI/issues)
- 🐛 Bugs: File an issue with reproduction steps

---

**Status**: 🚧 **Under Active Development** - UI foundation being established

**Next Milestone**: Functional single-pane chat (ETA: 2 weeks after framework decision)

---

*Last Updated: December 28, 2025*
