# AgentTUI Development Roadmap

## Phase 0: Validation (Foundation)

**Goal**: Verify all core technologies work together.

### Tasks

- [ ] OpenTUI hello world
  - Create basic BoxRenderable with text
  - Verify native module loads correctly
  - Test keyboard input handling

- [ ] OpenRouter streaming test
  - Connect to OpenRouter API
  - Parse SSE stream
  - Display tokens in terminal

- [ ] SQLite setup
  - Initialize better-sqlite3
  - Create schema (sessions, messages, tool_calls)
  - Test CRUD operations

- [ ] FocusManager prototype
  - Implement custom focus tracking
  - Test Tab/Shift+Tab navigation
  - Handle focus transfer between components

### Deliverables

- `examples/hello-world.ts` - OpenTUI basics
- `examples/stream-test.ts` - API streaming
- `src/state/focus-manager.ts` - Focus system

---

## Phase 1: Single Pane Chat

**Goal**: Functional single-pane chat interface.

### Tasks

- [ ] Message rendering
  - Create MessageBubble component
  - Role-based styling (user/assistant/system)
  - Markdown rendering support

- [ ] Chat input
  - Single-line InputRenderable wrapper
  - Enter to send, Shift+Enter for newline
  - Character limit indicator

- [ ] Streaming display
  - Token batching (20+ chars)
  - Cursor indicator during stream
  - Smooth scroll to bottom

- [ ] Session persistence
  - Save messages to SQLite
  - Load on startup
  - Clear session command

### Deliverables

- `src/components/chat/MessageList.ts`
- `src/components/chat/ChatInput.ts`
- `src/components/chat/StreamingText.ts`
- `src/services/persistence.ts`

---

## Phase 2: Tool Calls + HITL

**Goal**: AI can request tools, user approves/rejects.

### Tasks

- [ ] Tool detection
  - Parse tool_calls from stream
  - Accumulate partial JSON arguments
  - Detect completion

- [ ] Approval dialog
  - Modal overlay with tool details
  - Numbered parameters (1. 2. 3.)
  - Risk level indicator
  - Approve/Reject buttons

- [ ] Tool execution
  - Sandboxed executor with path validation
  - Dangerous pattern blocking
  - Result formatting

- [ ] Tool result display
  - Collapsible tool result cards
  - Success/failure styling
  - Duration indicator

### Deliverables

- `src/components/tools/ToolCallCard.ts`
- `src/components/tools/ApprovalDialog.ts`
- `src/services/tool-executor.ts`
- `src/services/security.ts`

---

## Phase 3: Thinking Stream

**Goal**: Display AI reasoning in separate pane.

### Tasks

- [ ] Thinking extraction
  - Parse thinking tokens from stream
  - Separate from content tokens
  - Handle thinking_signature

- [ ] Thinking display
  - Collapsible thinking panel
  - Real-time streaming
  - Fade/dim when complete

- [ ] Toggle controls
  - Keyboard shortcut (Ctrl+T)
  - Persistent preference
  - Per-session override

### Deliverables

- `src/components/thinking/ThinkingStream.ts`
- `src/services/stream-parser.ts` (extended)

---

## Phase 4: Multi-Pane

**Goal**: Split panes with independent sessions.

### Tasks

- [ ] Layout system
  - Binary tree layout structure
  - Horizontal/vertical splits
  - Resize handles

- [ ] Pane management
  - Create/close panes
  - Focus navigation (Ctrl+arrows)
  - Pane titles

- [ ] Session isolation
  - Independent sessions per pane
  - Shared tool executor
  - Cross-pane focus

### Deliverables

- `src/components/layout/PaneManager.ts`
- `src/components/layout/PaneSplit.ts`
- `src/state/layout-state.ts`

---

## Phase 5: Context Management

**Goal**: Visualize and manage context window.

### Tasks

- [ ] Token counting
  - Accurate token estimation
  - Per-message counts
  - Total context gauge

- [ ] Context gauge
  - Visual progress bar
  - Color-coded thresholds
  - Click to expand details

- [ ] Context pruning
  - Auto-summarization
  - Manual message removal
  - System message management

### Deliverables

- `src/components/context/ContextGauge.ts`
- `src/components/context/ContextManager.ts`
- `src/services/tokenizer.ts`

---

## Phase 6: Diff Viewer

**Goal**: Rich diff display for file changes.

### Tasks

- [ ] Diff rendering
  - Unified diff format
  - Syntax highlighting
  - Line numbers

- [ ] Interactive features
  - Accept/reject hunks
  - Navigate changes
  - Apply partial changes

### Deliverables

- `src/components/diff/DiffViewer.ts`
- `src/components/diff/DiffHunk.ts`

---

## Phase 7: Command Palette

**Goal**: Quick command access via Ctrl+K.

### Tasks

- [ ] Palette UI
  - Fuzzy search
  - Keyboard navigation
  - Command categories

- [ ] Commands
  - Model switching
  - Session management
  - Layout controls
  - Settings access

### Deliverables

- `src/components/CommandPalette.ts`
- `src/state/commands.ts`

---

## Phase 8: Polish & Performance

**Goal**: Production-ready quality.

### Tasks

- [ ] Performance optimization
  - Render profiling
  - Memory leak detection
  - Startup time optimization

- [ ] Error handling
  - Graceful degradation
  - User-friendly errors
  - Recovery options

- [ ] Accessibility
  - Screen reader support
  - High contrast mode
  - Keyboard-only operation

- [ ] Testing
  - Unit tests (80%+ coverage)
  - Integration tests
  - E2E tests

### Deliverables

- Performance benchmarks
- Test suite
- Documentation

---

## Future Phases

### Phase 9: Multi-Model

- Model switching per pane
- Model comparison mode
- Custom model configs

### Phase 10: Plugins

- Plugin API
- Tool plugins
- Theme plugins

### Phase 11: Collaboration

- Session sharing
- Real-time sync
- Export/import

---

## Timeline Estimates

| Phase | Focus | Complexity |
|-------|-------|------------|
| 0 | Validation | Low |
| 1 | Single Pane | Medium |
| 2 | Tool Calls | High |
| 3 | Thinking | Low |
| 4 | Multi-Pane | High |
| 5 | Context | Medium |
| 6 | Diff | Medium |
| 7 | Commands | Low |
| 8 | Polish | High |

*Note: No time estimates provided intentionally. Complexity indicates relative effort.*

---

## Success Metrics

- [ ] Single pane chat functional
- [ ] Tool calls with HITL approval working
- [ ] Thinking stream displays correctly
- [ ] Multi-pane layout stable
- [ ] No security vulnerabilities
- [ ] 60fps render performance
- [ ] <100MB memory usage
- [ ] Tests passing
