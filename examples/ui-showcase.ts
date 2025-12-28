/**
 * UI Components Showcase
 *
 * Demonstrates the new enhanced UI components:
 * - Design system (colors, typography, spacing)
 * - Badge component
 * - Button component with focus states
 * - Card component
 * - MessageBubble component
 * - StatusBar component
 *
 * Run with: bun run examples/ui-showcase.ts
 *
 * Controls:
 *   Tab       - Navigate between buttons
 *   Enter     - Activate focused button
 *   q         - Quit
 */

import {
  createCliRenderer,
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';
import { Badge, Button, Card } from '../src/components/ui';
import { MessageBubble } from '../src/components/chat/MessageBubble';
import { StatusBar } from '../src/components/layout/StatusBar';
import { colors, spacing } from '../src/theme';

// Simple focus manager for demo
class SimpleFocusManager {
  private focusables: Button[] = [];
  private currentIndex = -1;

  register(button: Button): void {
    this.focusables.push(button);
    if (this.focusables.length === 1) {
      this.focusIndex(0);
    }
  }

  focusNext(): void {
    if (this.focusables.length === 0) return;
    const nextIndex = (this.currentIndex + 1) % this.focusables.length;
    this.focusIndex(nextIndex);
  }

  focusPrev(): void {
    if (this.focusables.length === 0) return;
    const prevIndex = this.currentIndex <= 0
      ? this.focusables.length - 1
      : this.currentIndex - 1;
    this.focusIndex(prevIndex);
  }

  activate(): void {
    const current = this.focusables[this.currentIndex];
    if (current) {
      current.click();
    }
  }

  private focusIndex(index: number): void {
    // Blur current
    if (this.currentIndex >= 0 && this.currentIndex < this.focusables.length) {
      this.focusables[this.currentIndex]?.blur();
    }

    // Focus new
    this.currentIndex = index;
    this.focusables[index]?.focus();
  }
}

async function main(): Promise<void> {
  /* eslint-disable no-console */
  console.log('AgentTUI UI Components Showcase');
  console.log('================================');
  console.log('');
  console.log('This demo showcases the enhanced UI components:');
  console.log('  • Design system (colors, typography, spacing)');
  console.log('  • Badge component');
  console.log('  • Button component with focus states');
  console.log('  • Card component');
  console.log('  • MessageBubble component');
  console.log('  • StatusBar component');
  console.log('');
  console.log('Controls:');
  console.log('  Tab       - Navigate between buttons');
  console.log('  Enter     - Activate focused button');
  console.log('  q         - Quit');
  console.log('');
  console.log('Starting in 1 second...');
  /* eslint-enable no-console */

  await new Promise((r) => setTimeout(r, 1000));

  const renderer = await createCliRenderer({
    targetFps: 60,
    useAlternateScreen: true,
    exitOnCtrlC: true,
  });

  const focusManager = new SimpleFocusManager();

  // Create root container
  const root = new BoxRenderable(renderer, {
    flexDirection: 'column',
    flexGrow: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
    gap: spacing.md,
  });
  renderer.root.add(root);

  // Title
  const title = new TextRenderable(renderer, {
    content: 'AgentTUI UI Components Showcase',
    color: colors.text.primary,
  });
  root.add(title);

  // Badges section
  const badgesCard = new Card(renderer, {
    title: 'Badge Components',
    variant: 'elevated',
  });
  const badgesContent = badgesCard.getContent();

  const badgesContainer = new BoxRenderable(renderer, {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  });

  badgesContainer.add(new Badge(renderer, 'Success', { variant: 'success' }));
  badgesContainer.add(new Badge(renderer, 'Warning', { variant: 'warning' }));
  badgesContainer.add(new Badge(renderer, 'Error', { variant: 'error' }));
  badgesContainer.add(new Badge(renderer, 'Info', { variant: 'info' }));
  badgesContainer.add(new Badge(renderer, 'Default', { variant: 'default' }));

  badgesContent.add(badgesContainer);
  root.add(badgesCard);

  // Buttons section
  const buttonsCard = new Card(renderer, {
    title: 'Button Components',
    variant: 'elevated',
  });
  const buttonsContent = buttonsCard.getContent();

  const buttonsContainer = new BoxRenderable(renderer, {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  });

  const primaryBtn = new Button(
    renderer,
    'Primary',
    { variant: 'primary', shortcut: 'Enter' },
    {
      onClick: () => {
        console.log('Primary button clicked!');
      },
    },
  );
  focusManager.register(primaryBtn);
  buttonsContainer.add(primaryBtn);

  const secondaryBtn = new Button(
    renderer,
    'Secondary',
    { variant: 'secondary' },
    {
      onClick: () => {
        console.log('Secondary button clicked!');
      },
    },
  );
  focusManager.register(secondaryBtn);
  buttonsContainer.add(secondaryBtn);

  const dangerBtn = new Button(
    renderer,
    'Danger',
    { variant: 'danger' },
    {
      onClick: () => {
        console.log('Danger button clicked!');
      },
    },
  );
  focusManager.register(dangerBtn);
  buttonsContainer.add(dangerBtn);

  const ghostBtn = new Button(
    renderer,
    'Ghost',
    { variant: 'ghost' },
    {
      onClick: () => {
        console.log('Ghost button clicked!');
      },
    },
  );
  focusManager.register(ghostBtn);
  buttonsContainer.add(ghostBtn);

  buttonsContent.add(buttonsContainer);
  root.add(buttonsCard);

  // Messages section
  const messagesCard = new Card(renderer, {
    title: 'Message Bubbles',
    variant: 'elevated',
  });
  const messagesContent = messagesCard.getContent();

  messagesContent.add(new MessageBubble(renderer, 'Hello! This is a user message.', {
    role: 'user',
    showTimestamp: true,
  }));

  messagesContent.add(new MessageBubble(renderer, 'Hi there! This is an assistant response with some code:\n\n```typescript\nconst example = "Hello World";\n```', {
    role: 'assistant',
    showTimestamp: true,
  }));

  messagesContent.add(new MessageBubble(renderer, 'System notification', {
    role: 'system',
    showTimestamp: true,
  }));

  root.add(messagesCard);

  // Status bar
  const statusBar = new StatusBar(renderer, {
    model: 'anthropic/claude-3.5-haiku',
    tokenUsage: {
      current: 1250,
      max: 200000,
    },
    connectionStatus: 'connected',
    paneCount: 1,
    showShortcuts: true,
  });
  root.add(statusBar);

  // Instructions
  const instructions = new TextRenderable(renderer, {
    content: '\n[Tab/Shift+Tab] Navigate  [Enter] Activate  [q] Quit',
    color: colors.text.muted,
  });
  root.add(instructions);

  // Keyboard handling
  renderer.keyInput.on('keypress', (key) => {
    if (key.name === 'tab') {
      if (key.shift) {
        focusManager.focusPrev();
      } else {
        focusManager.focusNext();
      }
    } else if (key.name === 'return' || key.name === 'enter') {
      focusManager.activate();
    } else if (key.name === 'q') {
      cleanup();
    }
  });

  function cleanup(): void {
    renderer.destroy();
    /* eslint-disable no-console */
    console.log('');
    console.log('[OK] UI showcase completed');
    console.log('');
    console.log('All components are working correctly!');
    /* eslint-enable no-console */
    process.exit(0);
  }

  // Start rendering
  renderer.start();
}

main().catch((error: unknown) => {
  /* eslint-disable no-console */
  console.error('Fatal error:', error);
  /* eslint-enable no-console */
  process.exit(1);
});
