# UI Components Guide

## Quick Reference

This guide covers the improved UI components available in AgentTUI, inspired by Bubble Tea/Charm design patterns.

## Theme System

### Usage

```typescript
import { getTheme, themeManager, darkTheme, lightTheme } from '../components';

// Get current theme
const theme = getTheme();

// Switch themes
themeManager.useDark();
themeManager.useLight();

// Access theme properties
const primaryColor = theme.colors.primary;
const spacing = theme.spacing.md;
```

### Theme Structure

- **Colors**: Semantic color tokens (primary, success, warning, error, etc.)
- **Spacing**: Consistent scale (xs: 1, sm: 2, md: 4, lg: 8, xl: 16)
- **Borders**: Configurable border styles
- **Typography**: Font settings

## Base Components

### Button

Interactive button with focus states and variants.

```typescript
import { Button } from '../components';

const button = new Button(renderer, {
  label: 'Click Me',
  variant: 'primary', // 'primary' | 'secondary' | 'success' | 'warning' | 'error'
  onPress: () => {
    console.log('Button pressed!');
  },
  disabled: false,
  padding: 2,
});

// Focus management
button.setFocused(true);
button.press();
button.setDisabled(true);
```

**Variants:**
- `primary` - Blue, for main actions
- `secondary` - Gray, for secondary actions
- `success` - Green, for positive actions
- `warning` - Orange, for warnings
- `error` - Red, for destructive actions

### Card

Container component for grouping content.

```typescript
import { Card } from '../components';

const card = new Card(renderer, {
  title: 'Card Title',
  padding: 4,
  border: true,
  borderColor: '#00AAFF',
  backgroundColor: '#1A1A1A',
  width: 50,
  height: 20,
});

// Add content
card.add(someRenderable);

// Access content container
card.content.add(anotherRenderable);
```

### Badge

Status indicator badge.

```typescript
import { Badge } from '../components';

const badge = new Badge(renderer, {
  label: 'Active',
  variant: 'success',
  icon: '✓', // Optional icon prefix
});

// Update badge
badge.setLabel('Inactive');
badge.setVariant('error');
```

**Variants:** `primary`, `success`, `warning`, `error`, `info`, `secondary`

### Spinner

Animated loading indicator.

```typescript
import { Spinner } from '../components';

const spinner = new Spinner(renderer, {
  label: 'Loading...',
  color: '#00AAFF',
  speed: 100, // ms per frame
});

// Control spinner
spinner.start();
spinner.stop();
spinner.setLabel('Processing...');
spinner.destroy(); // Clean up
```

### ProgressBar

Visual progress indicator.

```typescript
import { ProgressBar } from '../components';

const progressBar = new ProgressBar(renderer, {
  width: 40,
  showPercentage: true,
  color: '#00AAFF',
  label: 'Task Progress',
});

// Update progress (0-100)
progressBar.setValue(75);
progressBar.setLabel('Almost done...');
progressBar.setColor('#00FF88');
```

## Layout Components

### Modal

Overlay modal dialog.

```typescript
import { Modal } from '../components';

const modal = new Modal(renderer, {
  title: 'Confirm Action',
  width: 50,
  height: 15,
  onClose: () => {
    console.log('Modal closed');
  },
  showCloseButton: true,
});

// Add content
modal.add(contentRenderable);

// Control visibility
modal.show();
modal.hide();
modal.toggle();

// Handle Escape key
modal.handleEscape();
```

## Component Composition Example

```typescript
import {
  Card,
  Button,
  Badge,
  Spinner,
  getTheme,
} from '../components';
import { BoxRenderable, TextRenderable } from '@opentui/core';

const theme = getTheme();

// Create a card
const card = new Card(renderer, {
  title: 'User Actions',
  padding: theme.spacing.md,
});

// Add buttons
const buttonContainer = new BoxRenderable(renderer, {
  flexDirection: 'row',
  gap: theme.spacing.sm,
});

const saveBtn = new Button(renderer, {
  label: 'Save',
  variant: 'success',
  onPress: () => saveData(),
});

const cancelBtn = new Button(renderer, {
  label: 'Cancel',
  variant: 'secondary',
  onPress: () => cancel(),
});

buttonContainer.add(saveBtn.renderable);
buttonContainer.add(cancelBtn.renderable);
card.add(buttonContainer);

// Add status badge
const statusBadge = new Badge(renderer, {
  label: 'Ready',
  variant: 'success',
  icon: '✓',
});
card.add(statusBadge.renderable);

// Add spinner
const spinner = new Spinner(renderer, {
  label: 'Processing...',
});
card.add(spinner.renderable);
spinner.start();
```

## Keyboard Navigation

Components integrate with the FocusManager pattern:

```typescript
import { FocusManager } from '../state/focus-manager';

const focusManager = new FocusManager();

// Register buttons
focusManager.register({
  id: 'save-btn',
  renderable: saveBtn.renderable,
  onFocus: () => saveBtn.setFocused(true),
  onBlur: () => saveBtn.setFocused(false),
  onActivate: () => saveBtn.press(),
});

// Navigate
focusManager.focusNext();
focusManager.focusPrev();
focusManager.activate();
```

## Best Practices

1. **Use semantic colors**: Always use theme colors, not hardcoded values
2. **Consistent spacing**: Use theme spacing scale
3. **Focus management**: Integrate with FocusManager for keyboard navigation
4. **Loading states**: Use Spinner for async operations
5. **Progress feedback**: Use ProgressBar for long-running tasks
6. **Modal dialogs**: Use Modal for confirmations and forms
7. **Component composition**: Build complex UIs from simple components

## Color Palette Reference

### Dark Theme (Default)

- **Primary**: `#00AAFF` - Bright blue
- **Success**: `#00FF88` - Green
- **Warning**: `#FFAA00` - Orange
- **Error**: `#FF4444` - Red
- **Secondary**: `#888888` - Gray
- **Text Primary**: `#FFFFFF` - White
- **Text Secondary**: `#CCCCCC` - Light gray
- **Text Dim**: `#888888` - Gray
- **Border Default**: `#444444` - Dark gray
- **Border Focused**: `#00AAFF` - Blue
- **Background Default**: `#000000` - Black
- **Background Elevated**: `#1A1A1A` - Dark gray

## Demo

Run the demo to see all components in action:

```bash
bun run examples/ui-components-demo.ts
```

Controls:
- `Tab` - Navigate buttons
- `Enter` - Activate button
- `Space` - Toggle spinner
- `M` - Toggle modal
- `Esc` - Close modal
- `Q` - Quit

## Migration Guide

### Before (Basic OpenTUI)

```typescript
const box = new BoxRenderable(renderer, {
  border: true,
  borderColor: '#444444',
  padding: 4,
});
```

### After (Using Components)

```typescript
const card = new Card(renderer, {
  title: 'My Card',
  padding: 4,
});
```

Benefits:
- Consistent styling
- Semantic colors
- Better focus management
- Reusable patterns

## Next Steps

1. Integrate components into existing chat components
2. Add more specialized components (Input, Select, etc.)
3. Create component variants
4. Add animations where supported
5. Build component library documentation
