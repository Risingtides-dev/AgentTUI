# UI Improvement Plan: Applying Bubble Tea/Charm Patterns to OpenTUI

## Executive Summary

This document investigates how to improve AgentTUI's UI by applying design patterns and best practices from Bubble Tea (Go) and Charm's component ecosystem to our OpenTUI (TypeScript/Zig) implementation.

**Current State**: The build is sound but UI hasn't been focused on. Only basic examples exist (`focus-test.ts`).

**Goal**: Create a modern, polished TUI that rivals the best Bubble Tea/Charm applications.

---

## 1. Bubble Tea/Charm Component Analysis

### 1.1 Core Charm Components

Charm provides excellent TUI components that we should replicate:

#### **Spinner** (`charmbracelet/lipgloss`)
- Animated loading indicators
- Multiple styles (dots, line, pulse, etc.)
- **OpenTUI Equivalent**: Custom `SpinnerRenderable` component

#### **Progress Bar** (`charmbracelet/progress`)
- Animated progress bars
- Percentage display
- Multiple styles (bar, spinner, dots)
- **OpenTUI Equivalent**: Custom `ProgressBarRenderable`

#### **Table** (`charmbracelet/table`)
- Sortable columns
- Row selection
- Styling with borders
- **OpenTUI Equivalent**: `BoxRenderable` + custom layout logic

#### **List** (`charmbracelet/list`)
- Keyboard navigation
- Filtering/search
- Custom item rendering
- **OpenTUI Equivalent**: `ScrollBoxRenderable` + custom focus management

#### **Bubble Tea Models**
- Clear separation of concerns (Model, View, Update)
- Message-based updates
- **OpenTUI Equivalent**: Zustand store + component props

#### **Lip Gloss Styling**
- Consistent color palette
- Border styles (single, double, rounded)
- Padding/margin utilities
- **OpenTUI Equivalent**: Theme system + style utilities

---

## 2. Key Design Patterns to Adopt

### 2.1 Component Composition

**Bubble Tea Pattern**:
```go
type model struct {
    spinner spinner.Model
    list    list.Model
    input   textinput.Model
}
```

**OpenTUI Equivalent**:
```typescript
class ChatPane extends BoxRenderable {
  private messageList: ScrollBoxRenderable;
  private input: InputRenderable;
  private spinner: SpinnerRenderable;
  
  constructor(renderer: CliRenderer) {
    super(renderer, { flexDirection: 'column' });
    // Compose components
  }
}
```

### 2.2 Styling System

**Charm Lip Gloss Pattern**:
```go
var (
    titleStyle = lipgloss.NewStyle().
        Bold(true).
        Foreground(lipgloss.Color("#FAFAFA")).
        Background(lipgloss.Color("#7D56F4")).
        PaddingTop(1).
        PaddingBottom(1).
        PaddingLeft(4).
        PaddingRight(4)
)
```

**OpenTUI Equivalent**:
```typescript
const theme = {
  colors: {
    primary: '#00AAFF',
    secondary: '#7D56F4',
    background: '#1a1a2e',
    text: '#FAFAFA',
    border: '#444444',
  },
  styles: {
    title: {
      color: '#FAFAFA',
      backgroundColor: '#7D56F4',
      padding: { top: 1, bottom: 1, left: 4, right: 4 },
    },
  },
};
```

### 2.3 Keyboard Navigation

**Bubble Tea Pattern**:
```go
switch msg := msg.(type) {
case tea.KeyMsg:
    switch msg.String() {
    case "ctrl+c", "q":
        return m, tea.Quit
    case "up", "k":
        m.list.CursorUp()
    case "down", "j":
        m.list.CursorDown()
    }
}
```

**OpenTUI Equivalent**:
```typescript
renderer.keyInput.on('keypress', (key) => {
  if (key.name === 'q' || (key.ctrl && key.name === 'c')) {
    cleanup();
  } else if (key.name === 'up' || key.name === 'k') {
    focusManager.focusPrev();
  } else if (key.name === 'down' || key.name === 'j') {
    focusManager.focusNext();
  }
});
```

### 2.4 Status Bar Pattern

**Charm Pattern**: Always-visible status bar at bottom
- Shows current mode, shortcuts, status
- Updates dynamically

**Implementation**:
```typescript
class StatusBar extends BoxRenderable {
  private leftText: TextRenderable;
  private rightText: TextRenderable;
  
  updateStatus(mode: string, shortcuts: string[]): void {
    this.leftText.content = mode;
    this.rightText.content = shortcuts.join(' • ');
  }
}
```

---

## 3. OpenTUI Component Capabilities

### 3.1 Available Renderables

From OpenTUI documentation:

| Component | Purpose | Charm Equivalent |
|-----------|---------|------------------|
| `BoxRenderable` | Flexbox container | `lipgloss.Style` container |
| `ScrollBoxRenderable` | Scrollable list | `list.Model` |
| `TextRenderable` | Static text | `lipgloss.Style` text |
| `InputRenderable` | Single-line input | `textinput.Model` |
| `TextareaRenderable` | Multi-line editor | Custom editor |
| `SelectRenderable` | Dropdown | `list.Model` with selection |
| `TabSelectRenderable` | Tab navigation | Custom tabs |
| `SliderRenderable` | Numeric slider | Custom slider |
| `CodeRenderable` | Syntax highlighting | `glamour` (markdown) |
| `DiffRenderable` | Unified diff | Custom diff |

### 3.2 Missing Components (Need Custom Implementation)

1. **Spinner** - Animated loading indicator
2. **Progress Bar** - Progress visualization
3. **Table** - Structured data display
4. **Modal/Dialog** - Overlay dialogs
5. **Toast/Notification** - Temporary messages
6. **Tabs** - Tab navigation (partial support via `TabSelectRenderable`)

---

## 4. Recommended UI Improvements

### 4.1 Theme System

**Create**: `src/themes/default.ts`

```typescript
export const defaultTheme = {
  colors: {
    // Primary palette
    primary: '#00AAFF',
    primaryDark: '#0088CC',
    primaryLight: '#33BBFF',
    
    // Semantic colors
    success: '#00FF88',
    warning: '#FFAA00',
    error: '#FF4444',
    info: '#00AAFF',
    
    // UI colors
    background: '#0a0a0f',
    surface: '#1a1a2e',
    surfaceLight: '#2a2a3e',
    border: '#444444',
    borderFocus: '#00AAFF',
    
    // Text colors
    text: '#FAFAFA',
    textSecondary: '#AAAAAA',
    textMuted: '#666666',
    
    // Role-specific (for messages)
    userBg: '#1a3a5e',
    assistantBg: '#2a2a3e',
    systemBg: '#3a2a1e',
  },
  
  spacing: {
    xs: 1,
    sm: 2,
    md: 4,
    lg: 6,
    xl: 8,
  },
  
  borders: {
    single: 'single',
    double: 'double',
    round: 'round',
  },
};
```

### 4.2 Component Library Structure

```
src/components/
├── base/              # Foundation components
│   ├── Spinner.ts
│   ├── ProgressBar.ts
│   ├── Badge.ts
│   └── Divider.ts
├── layout/            # Layout components
│   ├── StatusBar.ts
│   ├── PaneHeader.ts
│   ├── SplitPane.ts
│   └── Modal.ts
├── chat/              # Chat-specific
│   ├── MessageBubble.ts
│   ├── MessageList.ts
│   ├── ChatInput.ts
│   └── StreamingText.ts
├── data/              # Data display
│   ├── Table.ts
│   ├── List.ts
│   └── Tree.ts
├── forms/             # Form components
│   ├── Input.ts
│   ├── Textarea.ts
│   └── Select.ts
└── feedback/          # User feedback
    ├── Toast.ts
    ├── Loading.ts
    └── ErrorDisplay.ts
```

### 4.3 Enhanced Components

#### **Spinner Component**

```typescript
class SpinnerRenderable extends BoxRenderable {
  private frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
  private currentFrame = 0;
  private interval?: NodeJS.Timeout;
  
  start(): void {
    this.interval = setInterval(() => {
      this.currentFrame = (this.currentFrame + 1) % this.frames.length;
      this.updateFrame();
    }, 100);
  }
  
  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
}
```

#### **Progress Bar Component**

```typescript
class ProgressBarRenderable extends BoxRenderable {
  private value: number = 0; // 0-100
  private label?: string;
  
  setValue(value: number, label?: string): void {
    this.value = Math.max(0, Math.min(100, value));
    this.label = label;
    this.render();
  }
  
  render(): void {
    const width = this.width - 2; // Account for borders
    const filled = Math.floor((this.value / 100) * width);
    const bar = '█'.repeat(filled) + '░'.repeat(width - filled);
    // Update content
  }
}
```

#### **Table Component**

```typescript
class TableRenderable extends ScrollBoxRenderable {
  private columns: Column[];
  private rows: Row[];
  private selectedRow: number = -1;
  
  render(): void {
    // Render header
    // Render rows with selection highlight
  }
}
```

#### **Modal Component**

```typescript
class ModalRenderable extends BoxRenderable {
  constructor(
    renderer: CliRenderer,
    title: string,
    content: Renderable,
    options?: ModalOptions
  ) {
    super(renderer, {
      position: 'absolute',
      zIndex: 1000,
      // Center on screen
      left: Math.floor((renderer.width - width) / 2),
      top: Math.floor((renderer.height - height) / 2),
      border: true,
      backgroundColor: theme.colors.surface,
    });
  }
}
```

### 4.4 Enhanced Chat Components

#### **Message Bubble**

```typescript
class MessageBubble extends BoxRenderable {
  constructor(
    renderer: CliRenderer,
    message: Message,
    theme: Theme
  ) {
    const roleColors = {
      user: theme.colors.userBg,
      assistant: theme.colors.assistantBg,
      system: theme.colors.systemBg,
    };
    
    super(renderer, {
      flexDirection: 'column',
      backgroundColor: roleColors[message.role],
      padding: theme.spacing.md,
      border: true,
      borderColor: theme.colors.border,
      borderRadius: 2,
    });
    
    // Add role badge
    // Add timestamp
    // Add content (with markdown support)
    // Add tool calls if present
  }
}
```

#### **Status Bar**

```typescript
class StatusBar extends BoxRenderable {
  private leftSection: TextRenderable;
  private centerSection: TextRenderable;
  private rightSection: TextRenderable;
  
  update(
    mode: string,
    status: string,
    shortcuts: string[]
  ): void {
    this.leftSection.content = mode;
    this.centerSection.content = status;
    this.rightSection.content = shortcuts.join(' • ');
  }
}
```

---

## 5. Implementation Priority

### Phase 1: Foundation (Week 1)
1. ✅ Theme system
2. ✅ Spinner component
3. ✅ Progress bar component
4. ✅ Status bar component
5. ✅ Enhanced message bubble

### Phase 2: Core UI (Week 2)
1. ✅ Modal/Dialog component
2. ✅ Table component
3. ✅ Toast/Notification system
4. ✅ Enhanced chat input
5. ✅ Loading states

### Phase 3: Polish (Week 3)
1. ✅ Animations and transitions
2. ✅ Keyboard shortcuts overlay
3. ✅ Help system
4. ✅ Error boundaries
5. ✅ Accessibility improvements

---

## 6. Best Practices from Bubble Tea/Charm

### 6.1 State Management

**Bubble Tea**: Clear model separation
```go
type model struct {
    state State
    err   error
}
```

**OpenTUI**: Use Zustand with clear slices
```typescript
interface ChatSlice {
  messages: Message[];
  addMessage: (msg: Message) => void;
  clearMessages: () => void;
}
```

### 6.2 Error Handling

**Pattern**: Always show errors gracefully
```typescript
class ErrorDisplay extends BoxRenderable {
  show(error: Error): void {
    // Display error with retry option
  }
}
```

### 6.3 Loading States

**Pattern**: Show loading indicators for async operations
```typescript
if (isLoading) {
  return <Spinner />;
}
```

### 6.4 Keyboard Shortcuts

**Pattern**: Always show available shortcuts
- Status bar shows current shortcuts
- Help overlay (?) shows all shortcuts
- Context-sensitive shortcuts

### 6.5 Visual Feedback

**Pattern**: Immediate visual feedback for all actions
- Button press animations
- Focus indicators
- Hover states (if mouse supported)
- Success/error toasts

---

## 7. Migration Strategy

### Step 1: Create Component Library
- Build base components (Spinner, ProgressBar, etc.)
- Add theme system
- Create example implementations

### Step 2: Refactor Existing Components
- Update `focus-test.ts` with new components
- Apply theme system
- Add status bar

### Step 3: Build Chat UI
- Create message bubbles with new styling
- Add status bar
- Implement modal for tool approval

### Step 4: Add Polish
- Animations
- Transitions
- Error handling
- Help system

---

## 8. Example: Improved Chat Interface

```typescript
class ChatPane extends BoxRenderable {
  private header: PaneHeader;
  private messageList: MessageList;
  private input: ChatInput;
  private statusBar: StatusBar;
  private spinner: SpinnerRenderable;
  
  constructor(renderer: CliRenderer) {
    super(renderer, {
      flexDirection: 'column',
      backgroundColor: theme.colors.background,
    });
    
    // Header with model name and controls
    this.header = new PaneHeader(renderer, {
      title: 'Claude 3.5 Haiku',
      showControls: true,
    });
    
    // Scrollable message list
    this.messageList = new MessageList(renderer, {
      messages: [],
      onScroll: () => this.updateStatus(),
    });
    
    // Input with character count
    this.input = new ChatInput(renderer, {
      placeholder: 'Type a message...',
      onSubmit: (text) => this.sendMessage(text),
      maxLength: 4000,
    });
    
    // Status bar
    this.statusBar = new StatusBar(renderer);
    this.statusBar.update('Ready', '', ['Ctrl+K: Commands', 'Ctrl+W: Close']);
    
    // Loading spinner (hidden by default)
    this.spinner = new SpinnerRenderable(renderer);
    this.spinner.hidden = true;
    
    this.add(this.header);
    this.add(this.messageList);
    this.add(this.input);
    this.add(this.statusBar);
  }
  
  async sendMessage(text: string): Promise<void> {
    this.spinner.hidden = false;
    this.spinner.start();
    this.statusBar.update('Sending...', '', []);
    
    try {
      await this.session.sendMessage(text);
    } catch (error) {
      this.showError(error);
    } finally {
      this.spinner.hidden = true;
      this.spinner.stop();
      this.updateStatus();
    }
  }
}
```

---

## 9. Resources

### Bubble Tea/Charm References
- [Bubble Tea Documentation](https://github.com/charmbracelet/bubbletea)
- [Lip Gloss Styling](https://github.com/charmbracelet/lipgloss)
- [Charm Components](https://github.com/charmbracelet)
- [Bubble Tea Examples](https://github.com/charmbracelet/bubbletea/tree/master/examples)

### OpenTUI References
- OpenTUI Core API (from `@opentui/core`)
- Focus management patterns (from `examples/focus-test.ts`)

---

## 10. Next Steps

1. **Review this document** with the team
2. **Create component library** starting with Phase 1
3. **Build example implementations** to validate patterns
4. **Refactor existing code** to use new components
5. **Iterate based on feedback**

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**Author**: UI Improvement Investigation
