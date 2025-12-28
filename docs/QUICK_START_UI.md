# Quick Start: Using the New UI Components

## Installation

The UI components are already integrated. No additional installation needed!

## Basic Usage

### 1. Import Components

```typescript
import { Badge, Button, Card } from './components/ui';
import { MessageBubble } from './components/chat/MessageBubble';
import { StatusBar } from './components/layout/StatusBar';
import { colors, spacing } from './theme';
```

### 2. Create a Badge

```typescript
const badge = new Badge(renderer, 'Success', {
  variant: 'success', // 'default' | 'success' | 'warning' | 'error' | 'info'
  size: 'md',        // 'sm' | 'md' | 'lg'
});
```

### 3. Create a Button

```typescript
const button = new Button(
  renderer,
  'Click Me',
  {
    variant: 'primary',  // 'primary' | 'secondary' | 'danger' | 'ghost'
    size: 'md',          // 'sm' | 'md' | 'lg'
    shortcut: 'Enter',   // Optional keyboard shortcut hint
  },
  {
    onFocus: () => console.log('Focused'),
    onBlur: () => console.log('Blurred'),
    onClick: () => console.log('Clicked!'),
  },
);

// Focus management
button.focus();
button.blur();
button.click();
```

### 4. Create a Card

```typescript
const card = new Card(renderer, {
  title: 'My Card',           // Optional title
  variant: 'elevated',        // 'default' | 'elevated' | 'outlined'
  padding: 'md',              // Spacing key
});

// Add content
const content = card.getContent();
content.add(/* your components */);
```

### 5. Create a Message Bubble

```typescript
const message = new MessageBubble(renderer, 'Hello!', {
  role: 'user',              // 'user' | 'assistant' | 'system' | 'tool'
  showTimestamp: true,       // Show timestamp
  showAvatar: true,          // Show role icon
  maxWidth: 80,              // Optional max width
});
```

### 6. Create a Status Bar

```typescript
const statusBar = new StatusBar(renderer, {
  model: 'anthropic/claude-3.5-haiku',
  tokenUsage: {
    current: 1250,
    max: 200000,
  },
  connectionStatus: 'connected', // 'connected' | 'disconnected' | 'connecting'
  paneCount: 1,
  showShortcuts: true,
});

// Update dynamically
statusBar.setTokenUsage(1500, 200000);
statusBar.setConnectionStatus('connected');
```

## Using the Theme

### Colors

```typescript
import { colors } from './theme';

// Base colors
colors.background      // '#0D1117'
colors.surface         // '#161B22'
colors.border          // '#30363D'

// Text colors
colors.text.primary    // '#C9D1D9'
colors.text.secondary  // '#8B949E'
colors.text.muted      // '#6E7681'

// Semantic colors
colors.success.default // '#3FB950'
colors.warning.default // '#D29922'
colors.error.default   // '#F85149'
colors.info.default   // '#58A6FF'

// Role colors
colors.role.user.bg
colors.role.assistant.bg
colors.role.system.bg
colors.role.tool.bg
```

### Spacing

```typescript
import { spacing } from './theme';

spacing.xs    // 1
spacing.sm    // 2
spacing.md    // 4
spacing.lg    // 6
spacing.xl    // 8
spacing['2xl'] // 12
```

### Typography

```typescript
import { typography } from './theme';

typography.sizes.xs     // 10
typography.sizes.base   // 14
typography.sizes.lg     // 16

typography.weights.normal    // 400
typography.weights.bold      // 700
```

## Complete Example

See `examples/ui-showcase.ts` for a complete working example with:
- All components
- Focus management
- Keyboard navigation
- Real-world usage patterns

## Running the Showcase

```bash
bun run showcase
```

Or:

```bash
bun run examples/ui-showcase.ts
```

## Component API Reference

### Badge

```typescript
class Badge extends BoxRenderable {
  constructor(
    renderer: CliRenderer,
    content: string,
    options?: {
      variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
      size?: 'sm' | 'md' | 'lg';
    }
  );
  
  setContent(content: string): void;
  setVariant(variant: BadgeVariant): void;
}
```

### Button

```typescript
class Button extends BoxRenderable {
  constructor(
    renderer: CliRenderer,
    label: string,
    options?: {
      variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
      size?: 'sm' | 'md' | 'lg';
      shortcut?: string;
      disabled?: boolean;
    },
    callbacks?: {
      onFocus?: () => void;
      onBlur?: () => void;
      onClick?: () => void;
    }
  );
  
  focus(): void;
  blur(): void;
  click(): void;
  setDisabled(disabled: boolean): void;
  setLabel(label: string): void;
}
```

### Card

```typescript
class Card extends BoxRenderable {
  constructor(
    renderer: CliRenderer,
    options?: {
      title?: string;
      variant?: 'default' | 'elevated' | 'outlined';
      padding?: Spacing;
    }
  );
  
  getContent(): BoxRenderable;
  setTitle(title: string): void;
}
```

### MessageBubble

```typescript
class MessageBubble extends BoxRenderable {
  constructor(
    renderer: CliRenderer,
    content: string,
    options: {
      role: MessageRole;
      showTimestamp?: boolean;
      showAvatar?: boolean;
      maxWidth?: number;
    }
  );
  
  setContent(content: string): void;
  setTimestamp(timestamp: Date): void;
}
```

### StatusBar

```typescript
class StatusBar extends BoxRenderable {
  constructor(
    renderer: CliRenderer,
    options?: {
      model?: string;
      tokenUsage?: { current: number; max: number };
      connectionStatus?: 'connected' | 'disconnected' | 'connecting';
      paneCount?: number;
      showShortcuts?: boolean;
    }
  );
  
  setModel(model: string): void;
  setTokenUsage(current: number, max: number): void;
  setConnectionStatus(status: 'connected' | 'disconnected' | 'connecting'): void;
  setPaneCount(count: number): void;
}
```

## Tips

1. **Consistent Spacing**: Always use the spacing system instead of hardcoded values
2. **Color Variants**: Use semantic color variants for consistency
3. **Focus Management**: Integrate buttons with your FocusManager
4. **Dynamic Updates**: All components support runtime updates
5. **Composition**: Use Cards to group related components
6. **Status Indicators**: Use Badges for status displays

## Next Steps

- See `docs/UI_IMPROVEMENTS.md` for the full investigation report
- See `docs/UI_IMPLEMENTATION_SUMMARY.md` for implementation details
- Check `examples/ui-showcase.ts` for working examples
