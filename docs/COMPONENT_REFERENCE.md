# Component Reference Guide

Quick reference for using the improved UI components in AgentTUI.

## Theme System

```typescript
import { defaultTheme, getRoleColor, getStatusColor } from '../themes/default.js';

// Access colors
const primaryColor = defaultTheme.colors.primary;
const spacing = defaultTheme.spacing.md;

// Get role-specific color
const userBg = getRoleColor('user');

// Get status color
const errorColor = getStatusColor('error');
```

## Base Components

### Spinner

**Location**: `src/components/base/Spinner.ts`

```typescript
import { SpinnerRenderable } from '../components/base/Spinner.js';

// Create spinner
const spinner = new SpinnerRenderable(renderer, {
  style: 'dots',        // 'dots' | 'line' | 'pulse' | 'bounce'
  label: 'Loading...',  // Optional label
  color: '#00AAFF',     // Optional color
  speed: 100,           // Milliseconds per frame
});

// Control
spinner.start();
spinner.stop();
spinner.setLabel('Processing...');
spinner.setStyle('pulse');
```

**Styles**:
- `dots` - Rotating dots (default)
- `line` - Pulsing line
- `pulse` - Pulsing circle
- `bounce` - Bouncing dot

### Progress Bar

**Location**: `src/components/base/ProgressBar.ts`

```typescript
import { ProgressBarRenderable } from '../components/base/ProgressBar.js';

// Create progress bar
const progress = new ProgressBarRenderable(renderer, {
  width: 40,              // Bar width
  height: 1,              // Bar height
  showPercentage: true,    // Show percentage text
  showLabel: true,         // Show label
  label: 'Processing',     // Label text
  color: '#00AAFF',        // Bar color
  backgroundColor: '#444', // Background color
});

// Update progress
progress.setValue(50);                    // Set to 50%
progress.setValue(75, 'Almost done');     // Set with label
progress.increment(10);                   // Increment by 10%
const value = progress.getValue();        // Get current value
```

## Layout Components

### Status Bar

**Location**: `src/components/layout/StatusBar.ts`

```typescript
import { StatusBar } from '../components/layout/StatusBar.js';

// Create status bar
const statusBar = new StatusBar(renderer, {
  height: 1,                    // Height in lines
  backgroundColor: '#1a1a2e',   // Background color
  borderColor: '#444444',       // Border color
});

// Update all sections
statusBar.update(
  'Chat Mode',                    // Left: Mode
  'Ready',                         // Center: Status
  ['Ctrl+K: Commands', 'Ctrl+W: Close'] // Right: Shortcuts
);

// Update individual sections
statusBar.setMode('Edit Mode');
statusBar.setStatus('Saving...');
statusBar.setShortcuts(['Ctrl+S: Save', 'Esc: Cancel']);

// Status messages
statusBar.showError('Failed to save');
statusBar.showSuccess('Saved successfully');
statusBar.showWarning('Unsaved changes');
statusBar.reset(); // Reset to normal
```

### Modal

**Location**: `src/components/layout/Modal.ts`

```typescript
import { ModalRenderable } from '../components/layout/Modal.js';

// Create modal content
const content = new BoxRenderable(renderer, {
  flexDirection: 'column',
  gap: 2,
});
// ... add content to content box

// Create modal
const modal = new ModalRenderable(renderer, content, {
  title: 'Tool Approval',
  width: 60,
  height: 20,
  showCloseButton: true,
  backgroundColor: '#1a1a2e',
  borderColor: '#00AAFF',
});

// Handle close
modal.setOnClose(() => {
  console.log('Modal closed');
});

// Close programmatically
modal.close();

// Update title
modal.setTitle('New Title');

// Get content container to add more components
const container = modal.getContent();
container.add(newComponent);
```

## Usage Patterns

### Loading State Pattern

```typescript
class MyComponent extends BoxRenderable {
  private spinner: SpinnerRenderable;
  
  async loadData(): Promise<void> {
    this.spinner.start();
    this.spinner.setLabel('Loading data...');
    
    try {
      const data = await fetchData();
      // ... handle data
    } finally {
      this.spinner.stop();
    }
  }
}
```

### Progress Pattern

```typescript
class MyComponent extends BoxRenderable {
  private progress: ProgressBarRenderable;
  
  async processItems(items: Item[]): Promise<void> {
    for (let i = 0; i < items.length; i++) {
      await processItem(items[i]);
      const percent = ((i + 1) / items.length) * 100;
      this.progress.setValue(percent, `Processing ${i + 1}/${items.length}`);
    }
  }
}
```

### Status Update Pattern

```typescript
class MyComponent extends BoxRenderable {
  private statusBar: StatusBar;
  
  async performAction(): Promise<void> {
    this.statusBar.setStatus('Performing action...');
    
    try {
      await action();
      this.statusBar.showSuccess('Action completed');
    } catch (error) {
      this.statusBar.showError(`Failed: ${error.message}`);
    }
  }
}
```

### Modal Pattern

```typescript
class MyComponent extends BoxRenderable {
  showConfirmationDialog(): void {
    const content = new BoxRenderable(renderer, {
      flexDirection: 'column',
      gap: 2,
    });
    
    content.add(new TextRenderable(renderer, {
      content: 'Are you sure?',
    }));
    
    const modal = new ModalRenderable(renderer, content, {
      title: 'Confirm Action',
    });
    
    modal.setOnClose(() => {
      // Handle close
    });
    
    this.add(modal);
  }
}
```

## Component Composition

### Chat Pane Example

```typescript
class ChatPane extends BoxRenderable {
  private header: BoxRenderable;
  private messageList: ScrollBoxRenderable;
  private input: InputRenderable;
  private statusBar: StatusBar;
  private spinner: SpinnerRenderable;
  
  constructor(renderer: CliRenderer) {
    super(renderer, {
      flexDirection: 'column',
      backgroundColor: defaultTheme.colors.background,
    });
    
    // Header
    this.header = new BoxRenderable(renderer, {
      height: 3,
      border: true,
      borderBottom: true,
    });
    
    // Message list
    this.messageList = new ScrollBoxRenderable(renderer, {
      flexGrow: 1,
      live: true,
      stickyScroll: true,
    });
    
    // Input
    this.input = new InputRenderable(renderer, {
      placeholder: 'Type a message...',
    });
    
    // Status bar
    this.statusBar = new StatusBar(renderer);
    this.statusBar.update('Chat', 'Ready', ['Enter: Send', 'Ctrl+W: Close']);
    
    // Spinner (hidden by default)
    this.spinner = new SpinnerRenderable(renderer, {
      label: 'Thinking...',
    });
    this.spinner.hidden = true;
    
    // Compose
    this.add(this.header);
    this.add(this.messageList);
    this.add(this.input);
    this.add(this.statusBar);
    this.add(this.spinner);
  }
}
```

## Keyboard Integration

```typescript
renderer.keyInput.on('keypress', (key) => {
  if (key.name === 'escape' && modal) {
    modal.close();
  } else if (key.name === 'space') {
    spinner.start();
  }
});
```

## Theme Integration

```typescript
import { defaultTheme } from '../themes/default.js';

// Use theme colors
const box = new BoxRenderable(renderer, {
  backgroundColor: defaultTheme.colors.surface,
  borderColor: defaultTheme.colors.borderFocus,
  padding: defaultTheme.spacing.md,
});

// Use theme spacing
const container = new BoxRenderable(renderer, {
  gap: defaultTheme.spacing.sm,
  padding: defaultTheme.spacing.md,
});
```

## Best Practices

1. **Always use theme colors** - Don't hardcode colors
2. **Show loading states** - Use spinner for async operations
3. **Update status bar** - Keep user informed of current state
4. **Handle errors gracefully** - Use status bar error messages
5. **Compose components** - Build complex UIs from simple components
6. **Clean up resources** - Stop spinners, close modals on destroy

## See Also

- `docs/UI_IMPROVEMENT_PLAN.md` - Full improvement plan
- `docs/UI_IMPROVEMENTS_SUMMARY.md` - Implementation summary
- `examples/ui-showcase.ts` - Interactive examples
