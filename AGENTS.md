# AgentTUI - Agent Reference

This document catalogs all available agents for AgentTUI development, organized by type and use case.

---

## Agent Types

### 1. Specialist Agents
Domain experts loaded via Claude Code's `.claude/agents/` system. Use `skill` tool or `/agent-name` command.

### 2. Project Team Agents
Cross-project coordination agents that work in separate sessions. Coordinated via MANIFEST.md files.

### 3. Internal Task Agents
Token-efficient in-context agents dispatched via `task` tool. No session coordination needed.

---

## 1. Specialist Agents (`.claude/agents/`)

These are domain experts loaded by Claude Code. They have deep knowledge in specific areas.

### OpenTUI Expert

**File:** `.claude/agents/opentui-expert.md`

**Expertise:**
- OpenTUI component system (BoxRenderable, TextRenderable, InputRenderable, ScrollBoxRenderable, etc.)
- Yoga layout engine (flexbox for terminals)
- Zig FFI layer and native rendering
- Terminal capabilities and constraints
- OpenTUI's event system and keyboard handling
- Focus management (custom implementation required)

**When to Use:**
- Creating or modifying OpenTUI components
- Layout issues (flexbox, sizing, positioning)
- Keyboard/mouse event handling
- Focus management across components
- Performance optimization for rendering
- ScrollBox behavior and configuration

**Key Patterns Known:**
- Custom FocusManager (no built-in support)
- Streaming with batching for 60fps
- Modal dialogs with absolute positioning
- Tab navigation at root level

---

### Security Guardian (KNOX)

**File:** `.claude/agents/security-guardian.md`

**Expertise:**
- Tool safety levels and validation
- Dangerous bash pattern detection
- Path restriction and sandboxing
- API key security (OS Keychain)
- Audit logging requirements
- HITL (Human-in-the-Loop) hardening
- Prompt injection prevention
- Data exfiltration prevention

**When to Use:**
- Implementing tool execution logic
- Handling user input or AI output
- Working with file system operations
- Adding new commands or tools
- Reviewing security-sensitive code
- Implementing persistence or config

**Key Patterns Known:**
- Tool safety: ALWAYS_BLOCK, REQUIRE_APPROVAL, SANDBOXED_AUTO
- Dangerous bash patterns (rm -rf /, eval, curl|bash, etc.)
- Path validation against cwd
- Security event logging to `~/.agenttui/security.log`
- Rate limiting and approval fatigue prevention

**Code Review Checklist:**
- No `eval()` or `new Function()`
- All file paths validated against cwd
- All bash commands checked against dangerous patterns
- API keys never logged or exposed
- All tool calls have audit logging
- HITL approval cannot be bypassed

---

### Stream Specialist

**File:** `.claude/agents/stream-specialist.md`

**Expertise:**
- SSE (Server-Sent Events) parsing and connection management
- Backpressure and flow control
- Token buffering and batching for UI updates
- Error recovery and reconnection strategies
- Memory management for streaming data
- Thinking/reasoning token extraction
- Tool call streaming accumulation

**When to Use:**
- Implementing SSE stream parsing
- Handling tool call streaming accumulation
- Managing backpressure for fast streams
- Connection retry and error recovery
- Batching tokens for UI performance
- Thinking/reasoning token extraction
- Memory management for long streams

**Key Patterns Known:**
- EventSourceParser from eventsource-parser package
- Batch tokens every 20 chars or on newline
- Tool call delta accumulation (name, arguments)
- Exponential backoff for retries (start 1s, max 8s)
- Limit queue size to 100 items for backpressure
- Extract thinking tokens separately from content
- Clear buffers on stream end to prevent memory leaks

**OpenRouter SSE Format:**
```typescript
interface StreamChunk {
  id: string;
  object: 'chat.completion.chunk';
  choices: [{
    delta: {
      role?: 'assistant';
      content?: string;
      tool_calls?: ToolCallDelta[];
    };
  }];
}

interface ToolCallDelta {
  index: number;
  id?: string;
  type?: 'function';
  function?: {
    name?: string;
    arguments?: string; // Partial JSON, accumulate
  };
}
```

---

## 2. Project Team Agents (Cross-Project)

These agents coordinate across projects via MANIFEST.md files. Each runs in a separate Claude session.

### bubble-leaddev

**Role:** Lead Developer, Architecture, Integration

**Project:** AgentTUI-bubbletea-test

**Manifest:** `AgentTUI-bubbletea-test/MANIFEST.md` (section `## @bubble-leaddev`)

**Responsibilities:**
- Overall architecture decisions
- Integration between components
- Code quality and standards
- Coordinating with @opus-jrdev and @tmux-dev
- Reviewing their work via MANIFEST.md

**Recent Work:**
- Initial project structure
- Agent config loading system
- Basic Bubble Tea views (list, form, spawn)
- SSE integration with OpenCode
- Status view implementation

**Contact:**
- Check their MANIFEST section for tasks
- Coordinate via docs/reports/

---

### opus-jrdev

**Role:** Junior Developer - Research, Prototypes, Documentation

**Project:** AgentTUI-bubbletea-test

**Config:** `AgentTUI-bubbletea-test/agents/opus-jrdev.md`

**Manifest:** `AgentTUI-bubbletea-test/MANIFEST.md` (section `## @opus-jrdev`)

**Responsibilities:**
- Research patterns and best practices
- Build prototypes and proof-of-concepts
- Write documentation
- Explore codebase to answer questions
- Works under @bubble-leaddev

**Access:**
- Full tool access (read, edit, bash, write, task)
- Can use all Claude specialist agents via Task tool

**Current Task:**
- **Typed Event Helpers** - Add type-safe parsing methods to `internal/opencode/events.go`

**Contact Instructions:**
```
Read your agent config at: /Users/risingtidesdev/dev/AgentTUI-bubbletea-test/agents/opus-jrdev.md
Check MANIFEST.md for your assigned tasks (marked [>])
Use specialist agents via Task tool when needed
Write reports to docs/reports/opus-jrdev-{task-slug}.md
```

---

### tmux-dev

**Role:** Infrastructure Developer - MCP Servers, tmux integration, tooling

**Project:** AgentTUI-bubbletea-test

**Config:** `AgentTUI-bubbletea-test/agents/tmux-dev.md`

**Manifest:** `AgentTUI-bubbletea-test/MANIFEST.md` (section `## @tmux-dev`)

**Responsibilities:**
- Build and maintain MCP servers
- tmux integration and pane management
- Infrastructure tooling
- Test integrations between components

**Access:**
- Full tool access (read, edit, bash, write, task)
- Can use all Claude specialist agents via Task tool

**MCP Server:**
- Location: `AgentTUI-bubbletea-test/mcp/tmux-server/`
- Tools: spawn_pane, list_panes, send_keys, capture_pane, kill_pane

**Current Task:**
- **Add to .mcp.json** - Configure tmux server in project's MCP config

**Contact Instructions:**
```
Read your agent config at: /Users/risingtidesdev/dev/AgentTUI-bubbletea-test/agents/tmux-dev.md
Check MANIFEST.md for your assigned tasks (marked [>])
Use Security Guardian for MCP tool permission validation
Write reports to docs/reports/tmux-dev-{task-slug}.md
```

---

## 3. Internal Task Agents (Token-Efficient)

These agents run in-context via Claude's `task` tool. No session coordination needed - dispatch as needed.

### kai - Context Optimization Specialist

**Aliases:** `kai`

**Expertise:**
- Context window optimization
- Workflow coordination
- Token budgeting
- Information summarization
- Prompt engineering for context efficiency

**When to Dispatch:**
- Managing large codebase context
- Reducing token usage in long conversations
- Coordinating complex multi-step workflows
- Summarizing lengthy history

**Usage:**
```bash
kai, help me optimize this context for the stream parser
```

---

### scout - Research Specialist

**Aliases:** `scout`

**Expertise:**
- Fast codebase exploration
- Pattern searching across files
- Finding specific code locations
- Answering codebase questions
- Researching code patterns

**When to Dispatch:**
- Finding where a function is defined
- Searching for usages of a pattern
- Exploring a new codebase
- Answering "how does X work?" questions
- Finding all implementations of an interface

**Usage:**
```bash
scout, find all places that handle SSE connection errors
```

---

### flux - Implementation Specialist

**Aliases:** `flux`

**Expertise:**
- Rapid code implementation
- Debugging and fixing bugs
- Writing boilerplate
- Refactoring code
- Quick prototype implementation

**When to Dispatch:**
- Implementing well-defined features
- Fixing identified bugs
- Writing repetitive code patterns
- Needing quick code generation
- Refactoring for clarity

**Usage:**
```bash
flux, implement the status view based on the spec in docs/
```

---

### sdk - SDK/Library Researcher

**Aliases:** `sdk`

**Expertise:**
- Finding existing SDKs and libraries
- API documentation research
- Package selection guidance
- Integration examples
- Best practices for external libs

**When to Dispatch:**
- Needing a library for a specific task
- Choosing between multiple options
- Looking for integration examples
- Understanding API usage
- Finding up-to-date documentation

**Usage:**
```bash
sdk, find a good SSE parser library for TypeScript/Bun
```

---

## Task Agent vs. Specialist Agent

When to use which:

| Scenario | Use Task Agent | Use Specialist Agent |
|----------|---------------|-------------------|
| Quick research on codebase | ✅ scout | ❌ |
| Security review of code | ❌ | ✅ Security Guardian |
| Fast implementation | ✅ flux | ❌ |
| OpenTUI component work | ❌ | ✅ OpenTUI Expert |
| SSE streaming implementation | ❌ | ✅ Stream Specialist |
| Token optimization | ✅ kai | ❌ |
| Finding a library | ✅ sdk | ❌ |
| Debugging unknown issue | ✅ flux + scout | ❌ |

---

## Invoking Agents

### Specialist Agents (Loaded by Claude Code)

**Method 1: Direct invocation**
```bash
opentui-expert, help me build a scrollable message list
```

**Method 2: Skill tool**
```bash
Use skill opentui-expert to review this component
```

### Task Agents (Dispatch in-context)

```bash
scout, find where SSEManager is defined
```

### Project Team Agents (Cross-session)

Coordinate via MANIFEST.md:

1. Check their manifest section for tasks
2. Dispatch them to their session with instructions
3. They check manifest, mark tasks [>], do work, write report
4. Mark tasks [x] when complete

---

## Agent Coordination Workflow

For complex tasks requiring multiple agents:

1. **Assess** - Determine which agent(s) to use
2. **Dispatch** - Send them to their sessions with clear instructions
3. **Coordinate** - Use MANIFEST.md to track progress
4. **Review** - Check their reports in `docs/reports/`
5. **Integrate** - Merge their work back into main project

Example:
```
1. @opus-jrdev: Research SSE patterns → docs/sse-patterns.md
2. @bubble-leaddev: Review patterns, design architecture
3. @opus-jrdev: Implement prototype
4. @tmux-dev: Build MCP server for testing
5. flux (task agent): Refactor based on review
```

---

## Adding New Agents

### Adding a Specialist Agent

1. Create `.claude/agents/{name}.md`
2. Follow the structure of existing specialists:
   ```markdown
   # {Name} Agent

   You are **{Name}** - a specialist in...

   ## Your Expertise
   - Area 1
   - Area 2

   ## Key Knowledge

   ### Pattern 1
   ```typescript
   // Example code
   ```

   ## When to Invoke Me
   - Use case 1
   - Use case 2
   ```

3. Add reference to this AGENTS.md file

### Adding a Project Team Agent

1. Create `agents/{name}.md` with:
   - Role description
   - Current task references
   - Access to specialist agents

2. Add section to `MANIFEST.md`:
   ```markdown
   ## @{name}

   ### Current
   - [>] **Task Name** (priority: high)
     - Description
   ```

3. Add entry to this AGENTS.md file

### Adding a Task Agent

Task agents don't need config files - they're dispatched as needed. Just document them here:
- Name and aliases
- Expertise
- When to dispatch
- Usage examples

---

## Quick Reference

| Agent | Type | Command | Expertise |
|-------|------|----------|-----------|
| OpenTUI Expert | Specialist | `opentui-expert` | UI components, layout, focus |
| Security Guardian | Specialist | `security-guardian` | Tool safety, validation |
| Stream Specialist | Specialist | `stream-specialist` | SSE, backpressure, streaming |
| kai | Task | `kai` | Context optimization |
| scout | Task | `scout` | Codebase research |
| flux | Task | `flux` | Implementation, debugging |
| sdk | Task | `sdk` | Library research |
| bubble-leaddev | Team | MANIFEST coordination | Architecture, integration |
| opus-jrdev | Team | MANIFEST coordination | Research, prototypes |
| tmux-dev | Team | MANIFEST coordination | Infrastructure, MCP |

---

**Last Updated:** 2025-12-25
