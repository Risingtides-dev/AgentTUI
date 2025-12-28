# Agent TUI - Keyboard Reference

```
┌─────────────────────────────────────────────────────────────┐
│                    AGENT TUI SHORTCUTS                      │
└─────────────────────────────────────────────────────────────┘

GLOBAL (All Views)
  1         Switch to Agent List
  2         Switch to Status Dashboard
  q         Quit application
  ?         Show help (TODO)

AGENT LIST VIEW
  j / k     Navigate up/down
  ↑ / ↓     Navigate up/down
  Enter     Edit selected agent
  s         Spawn agent in OpenCode
  n         Create new agent
  /         Filter agents
  Esc       Clear filter (when filtering)

AGENT FORM VIEW
  Tab           Next field
  Shift+Tab     Previous field
  Enter         Save (when on Save button)
  Esc           Cancel and return to list
  ↑ / ↓         Navigate dropdown options (when focused)

STATUS DASHBOARD VIEW
  j / k     Navigate sessions
  ↑ / ↓     Navigate sessions
  Enter     View conversation
  r         Refresh sessions
  Esc       Back to Agent List

CONVERSATION VIEW
  j / k     Scroll messages
  ↑ / ↓     Scroll messages
  r         Refresh messages
  Esc       Back to Status Dashboard

┌─────────────────────────────────────────────────────────────┐
│                      FIELD NAVIGATION                       │
└─────────────────────────────────────────────────────────────┘

Agent Form Fields (cycle with Tab):
  0. Name           Text input (lowercase, no spaces)
  1. Description    Text input (required)
  2. Mode           Select (subagent/root)
  3. Max Steps      Number input (1-100)
  4. Tools          Checkboxes (7 tools)
  5. Edit Perm      Select (allow/ask/deny)
  6. Bash Perm      Select (allow/ask/deny)
  7. [Save]         Press Enter to save

┌─────────────────────────────────────────────────────────────┐
│                     VISUAL INDICATORS                       │
└─────────────────────────────────────────────────────────────┘

  ▶         Currently selected item
  ●         Connected (green)
  ○         Disconnected (red)
  ✓         Enabled/checked
  [ ]       Disabled/unchecked

Colors:
  Green     Selected, connected, success, allow
  Red       Error, disconnected, deny
  Yellow    Warning, running, ask
  Gray      Dimmed, inactive
  Cyan      Headers
  Blue      Assistant messages

┌─────────────────────────────────────────────────────────────┐
│                      QUICK START                            │
└─────────────────────────────────────────────────────────────┘

1. Install:     bun install
2. Run:         bun src/index.tsx
3. Navigate:    j/k to move, Enter to select
4. Create:      Press 'n' to create new agent
5. Edit:        Press Enter on an agent
6. Monitor:     Press '2' to view sessions
7. Quit:        Press 'q' to exit

┌─────────────────────────────────────────────────────────────┐
│                     CONFIGURATION                           │
└─────────────────────────────────────────────────────────────┘

Agent configs:    ~/.agents/*.yaml
OpenCode URL:     http://localhost:10240 (default)
SSE endpoint:     /stream

Example agent:    ~/.agents/example-agent.yaml

┌─────────────────────────────────────────────────────────────┐
│                       PRO TIPS                              │
└─────────────────────────────────────────────────────────────┘

• Use '/' to quickly filter large agent lists
• Tab through form fields faster than clicking
• Create template agents for common use cases
• Use 'r' to refresh sessions when backend updates
• Name agents with prefixes for organization (eg: dev-*, test-*)
• Press 'q' from any view to quit instantly
```

