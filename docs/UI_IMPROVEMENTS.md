# UI Improvements Investigation & Recommendations

## Executive Summary

This document investigates modern TUI frameworks and components that could enhance AgentTUI's user interface. The current build uses OpenTUI (@opentui/core), which is functional but the UI layer needs refinement and modern component patterns.

## Current State Analysis

### Current Stack
- **Framework**: OpenTUI (@opentui/core v0.1.62)
- **Language**: TypeScript
- **Runtime**: Bun/Node.js
- **State**: Zustand
- **Status**: Phase 0 validation complete, minimal UI implementation

### Current Limitations
1. **Basic Components**: Only BoxRenderable and TextRenderable used
2. **No Rich Components**: Missing tables, lists, progress bars, spinners
3. **Manual Focus Management**: Custom FocusManager needed (no built-in)
4. **Limited Styling**: Basic border/color support, no themes
5. **No Layout Helpers**: Manual flexbox configuration
6. **No Animation**: Static rendering only

## Modern TUI Framework Options

### Option 1: Enhance with OpenTUI + Custom Components
**Pros:**
- Already integrated
- Native performance (Zig backend)
- Modern flexbox layout
- TypeScript-first API

**Cons:**
- Limited component library
- Need to build everything custom
- Smaller community
- Less documentation/examples

**Recommendation**: ✅ **KEEP** but enhance with custom components

### Option 2: Ink (React for CLI)
**Pros:**
- React ecosystem (hooks, components)
- Large component library (@ink components)
- Excellent documentation
- Active community

**Cons:**
- React overhead
- Different paradigm (would require rewrite)
- Not as performant as native

**Recommendation**: ❌ **NOT RECOMMENDED** - too different from current architecture

### Option 3: Blessed/Neo-Blessed
**Pros:**
- Mature, battle-tested
- Rich component set (tables, lists, forms)
- Good documentation
- Many examples

**Cons:**
- Older API style
- Less TypeScript-friendly
- Performance concerns with complex layouts
- Maintenance status unclear

**Recommendation**: ⚠️ **CONSIDER** for specific components only

### Option 4: Charm Libraries (JavaScript)
Charm provides several JS libraries:
- `charm` - ANSI cursor control (low-level)
- `@charmbracelet` packages - Modern components

**Available Charm Packages:**
- `@charmbracelet/bubbletea` - ❌ Go-only, not applicable
- `@charmbracelet/lipgloss` - ❌ Go-only
- `charm` (npm) - ✅ ANSI utilities (could complement)

**Recommendation**: ⚠️ **LIMITED USE** - Charm's main libraries are Go-only

### Option 5: Hybrid Approach (RECOMMENDED)
**Use OpenTUI as base + add modern component patterns inspired by Charm/Blessed**

## Recommended UI Improvements

### 1. Component Library Expansion

#### A. Rich Text Components
```typescript
// src/components/ui/Text.ts
- MarkdownRenderer (syntax highlighting)
- CodeBlock (with line numbers)
- Link (clickable URLs)
- Emoji support
- Text wrapping with proper indentation
```

#### B. Layout Components
```typescript
// src/components/ui/Layout.ts
- Container (with padding/margin helpers)
- Stack (vertical/horizontal with gap)
- Grid (for structured layouts)
- Spacer (flexible space)
- Divider (horizontal/vertical lines)
```

#### C. Interactive Components
```typescript
// src/components/ui/Interactive.ts
- Button (with focus states, shortcuts)
- Input (multi-line support, validation)
- Select/Dropdown (keyboard navigable)
- Checkbox
- RadioGroup
- Tabs
```

#### D. Data Display Components
```typescript
// src/components/ui/Data.ts
- Table (sortable, scrollable)
- List (virtualized, selectable)
- ProgressBar (animated)
- Spinner (loading indicator)
- Badge (status indicators)
- Card (elevated container)
```

#### E. Overlay Components
```typescript
// src/components/ui/Overlay.ts
- Modal (centered dialog)
- Tooltip (contextual help)
- Popover (positioned content)
- Toast (notification)
- LoadingOverlay
```

### 2. Design System

#### Color Palette
```typescript
// src/theme/colors.ts
export const colors = {
  // Base colors
  background: '#0D1117',
  surface: '#161B22',
  border: '#30363D',
  
  // Text colors
  text: {
    primary: '#C9D1D9',
    secondary: '#8B949E',
    muted: '#6E7681',
    inverse: '#0D1117',
  },
  
  // Semantic colors
  success: '#3FB950',
  warning: '#D29922',
  error: '#F85149',
  info: '#58A6FF',
  
  // Accent colors
  accent: {
    primary: '#58A6FF',
    secondary: '#BC8CFF',
    highlight: '#FFA657',
  },
  
  // Role colors (for messages)
  role: {
    user: '#58A6FF',
    assistant: '#C9D1D9',
    system: '#8B949E',
    tool: '#BC8CFF',
  },
};
```

#### Typography
```typescript
// src/theme/typography.ts
export const typography = {
  fontFamily: 'monospace',
  sizes: {
    xs: 10,
    sm: 12,
    base: 14,
    lg: 16,
    xl: 18,
    '2xl': 20,
  },
  weights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
};
```

#### Spacing System
```typescript
// src/theme/spacing.ts
export const spacing = {
  xs: 1,
  sm: 2,
  md: 4,
  lg: 6,
  xl: 8,
  '2xl': 12,
  '3xl': 16,
};
```

### 3. Enhanced Component Patterns

#### A. MessageBubble Component
```typescript
// src/components/chat/MessageBubble.ts
Features:
- Role-based styling (user/assistant/system)
- Avatar/icon indicator
- Timestamp (hover to show)
- Copy button (on focus)
- Collapsible long content
- Markdown rendering
- Code block syntax highlighting
- Link detection and rendering
```

#### B. ToolCallCard Component
```typescript
// src/components/tools/ToolCallCard.ts
Features:
- Risk level badge (color-coded)
- Expandable parameter list
- JSON syntax highlighting
- Diff preview (for file operations)
- Status indicator (pending/approved/rejected)
- Action buttons (Approve/Reject/View Diff)
- Keyboard shortcuts (Enter/Esc)
```

#### C. ThinkingStream Component
```typescript
// src/components/thinking/ThinkingStream.ts
Features:
- Collapsible panel
- Fade animation when complete
- Syntax highlighting for code snippets
- Scrollable content
- Token count indicator
- Copy to clipboard
```

#### D. ContextGauge Component
```typescript
// src/components/context/ContextGauge.ts
Features:
- Visual progress bar
- Color thresholds (green/yellow/red)
- Token count display
- Click to expand details
- Per-message breakdown
- Pruning suggestions
```

### 4. Animation & Transitions

#### Smooth Scrolling
```typescript
// Smooth scroll to bottom when new messages arrive
// Gradual fade-in for new messages
// Slide transitions for pane splits
```

#### Loading States
```typescript
// Animated spinner during API calls
// Pulsing dots for streaming
// Progress bar for long operations
```

#### Focus Transitions
```typescript
// Smooth border color transitions
// Highlight pulse on focus
// Smooth pane focus transitions
```

### 5. Keyboard Navigation Enhancements

#### Enhanced Shortcuts
```typescript
// Global shortcuts
Ctrl+K: Command palette
Ctrl+P: Quick pane switch
Ctrl+/: Help overlay
Ctrl+,: Settings

// Pane shortcuts
Ctrl+\: Split vertical
Ctrl+-: Split horizontal
Ctrl+W: Close pane
Ctrl+←/→/↑/↓: Navigate panes

// Message shortcuts
Ctrl+C: Copy focused message
Ctrl+A: Select all text
Esc: Clear input / Close modal
```

#### Focus Indicators
```typescript
// Visual focus indicators
- Border highlight (animated)
- Background highlight
- Cursor position indicator
- Focus ring (accessibility)
```

### 6. Layout Improvements

#### Responsive Design
```typescript
// Adapt to terminal size changes
// Minimum pane sizes
// Auto-collapse on small terminals
// Scroll indicators when content overflows
```

#### Split Pane Enhancements
```typescript
// Resizable split handles
// Visual drag indicator
// Keyboard resize (Ctrl+Shift+arrows)
// Split ratio persistence
```

### 7. Status Bar Enhancements

```typescript
// src/components/layout/StatusBar.ts
Features:
- Current model indicator
- Token usage (current/max)
- Connection status
- Pane count
- Time/date
- Keyboard shortcut hints
- Notification badges
```

### 8. Command Palette

```typescript
// src/components/CommandPalette.ts
Features:
- Fuzzy search
- Command categories
- Keyboard navigation
- Recent commands
- Command descriptions
- Keyboard shortcut display
```

## Implementation Priority

### Phase 1: Foundation (High Priority)
1. ✅ Design system (colors, typography, spacing)
2. ✅ Enhanced Button component
3. ✅ Enhanced Input component
4. ✅ Card/Container components
5. ✅ Badge component

### Phase 2: Chat Components (High Priority)
1. ✅ MessageBubble with markdown
2. ✅ StreamingText with animations
3. ✅ ChatInput with multi-line
4. ✅ MessageList with virtualization

### Phase 3: Tool Components (Medium Priority)
1. ✅ ToolCallCard with rich display
2. ✅ ApprovalDialog modal
3. ✅ DiffViewer component
4. ✅ ToolResult display

### Phase 4: Layout Components (Medium Priority)
1. ✅ StatusBar enhancements
2. ✅ PaneSplit with resize handles
3. ✅ CommandPalette
4. ✅ Modal/Overlay system

### Phase 5: Polish (Low Priority)
1. ✅ Animations and transitions
2. ✅ Loading states
3. ✅ Error states
4. ✅ Empty states
5. ✅ Help system

## Specific Charm-Inspired Patterns

While Charm's main libraries are Go-only, we can adopt their design patterns:

### 1. Lipgloss-Style Styling
```typescript
// Utility functions for consistent styling
const style = {
  primary: (text: string) => `\x1b[38;5;111m${text}\x1b[0m`,
  success: (text: string) => `\x1b[38;5;77m${text}\x1b[0m`,
  // ... more styles
};
```

### 2. Bubble Tea-Style Component Model
```typescript
// Component interface inspired by Bubble Tea
interface Component {
  init(): ComponentState;
  update(msg: Message): ComponentState;
  view(state: ComponentState): Renderable;
}
```

### 3. Charm's Component Patterns
- **Spinner**: Use for loading states
- **Progress**: Use for token usage
- **Table**: Use for tool call parameters
- **List**: Use for command palette
- **Border**: Consistent border styling

## Migration Strategy

### Option A: Incremental Enhancement (RECOMMENDED)
1. Keep OpenTUI as base
2. Build component library on top
3. Add design system
4. Enhance existing components gradually
5. No breaking changes

### Option B: Component-by-Component Replacement
1. Identify weakest components
2. Replace with enhanced versions
3. Maintain API compatibility
4. Test incrementally

## Conclusion

**Recommendation**: Enhance OpenTUI with a modern component library and design system, adopting patterns from Charm/Blessed while maintaining OpenTUI's performance benefits.

**Key Actions**:
1. Create design system (colors, typography, spacing)
2. Build component library incrementally
3. Enhance existing components with rich features
4. Add animations and transitions
5. Improve keyboard navigation
6. Add status bar and command palette

**Timeline**: This can be done incrementally without breaking existing functionality, allowing for continuous improvement while maintaining a working application.
