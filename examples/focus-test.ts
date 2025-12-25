/**
 * FocusManager Prototype Test
 *
 * Phase 0 validation: Verify custom focus management works with OpenTUI
 *
 * Run with: bun run examples/focus-test.ts
 *
 * Controls:
 *   Tab       - Next focusable
 *   Shift+Tab - Previous focusable
 *   Enter     - Activate focused element
 *   q         - Quit
 */

import {
  createCliRenderer,
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';

// ============================================================================
// FocusManager - Custom focus management for OpenTUI
// ============================================================================

interface Focusable {
  renderable: Renderable;
  id: string;
  onFocus?: () => void;
  onBlur?: () => void;
  onActivate?: () => void;
}

class FocusManager {
  private focusables: Focusable[] = [];
  private currentIndex = -1;
  private _enabled = true;

  get enabled(): boolean {
    return this._enabled;
  }

  set enabled(value: boolean) {
    this._enabled = value;
  }

  get currentFocused(): Focusable | null {
    if (this.currentIndex < 0 || this.currentIndex >= this.focusables.length) {
      return null;
    }
    return this.focusables[this.currentIndex] ?? null;
  }

  register(focusable: Focusable): void {
    this.focusables.push(focusable);
    // Auto-focus first registered element
    if (this.focusables.length === 1) {
      this.focusFirst();
    }
  }

  unregister(id: string): void {
    const index = this.focusables.findIndex((f) => f.id === id);
    if (index !== -1) {
      this.focusables.splice(index, 1);
      if (this.currentIndex >= this.focusables.length) {
        this.currentIndex = this.focusables.length - 1;
      }
    }
  }

  focusFirst(): void {
    if (this.focusables.length > 0) {
      this.focusIndex(0);
    }
  }

  focusLast(): void {
    if (this.focusables.length > 0) {
      this.focusIndex(this.focusables.length - 1);
    }
  }

  focusNext(): void {
    if (!this._enabled || this.focusables.length === 0) return;
    const nextIndex = (this.currentIndex + 1) % this.focusables.length;
    this.focusIndex(nextIndex);
  }

  focusPrev(): void {
    if (!this._enabled || this.focusables.length === 0) return;
    const prevIndex =
      this.currentIndex <= 0
        ? this.focusables.length - 1
        : this.currentIndex - 1;
    this.focusIndex(prevIndex);
  }

  focusById(id: string): void {
    const index = this.focusables.findIndex((f) => f.id === id);
    if (index !== -1) {
      this.focusIndex(index);
    }
  }

  private focusIndex(index: number): void {
    // Blur current
    const current = this.focusables[this.currentIndex];
    if (current) {
      current.onBlur?.();
    }

    // Focus new
    this.currentIndex = index;
    const next = this.focusables[index];
    if (next) {
      next.onFocus?.();
    }
  }

  activate(): void {
    const current = this.currentFocused;
    if (current) {
      current.onActivate?.();
    }
  }

  clear(): void {
    this.focusables = [];
    this.currentIndex = -1;
  }
}

// ============================================================================
// Demo Application
// ============================================================================

async function main(): Promise<void> {
  /* eslint-disable no-console */
  console.log('FocusManager Prototype Test');
  console.log('===========================');
  console.log('');
  console.log('Controls:');
  console.log('  Tab       - Next focusable');
  console.log('  Shift+Tab - Previous focusable');
  console.log('  Enter     - Activate focused element');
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

  const focusManager = new FocusManager();

  // Create root container
  const root = new BoxRenderable(renderer, {
    flexDirection: 'column',
    padding: 2,
    gap: 1,
  });
  renderer.root.add(root);

  // Title
  const title = new TextRenderable(renderer, {
    content: 'FocusManager Demo - Press Tab to navigate, Enter to activate',
  });
  root.add(title);

  // Status line
  const status = new TextRenderable(renderer, {
    content: 'Status: Ready',
    color: '#888888',
  });

  // Create focusable buttons
  const buttons = ['Button 1', 'Button 2', 'Button 3', 'Quit'];
  const buttonBoxes: BoxRenderable[] = [];

  const buttonContainer = new BoxRenderable(renderer, {
    flexDirection: 'row',
    gap: 2,
    marginTop: 1,
  });
  root.add(buttonContainer);

  for (let i = 0; i < buttons.length; i++) {
    const label = buttons[i];
    if (!label) continue;

    const box = new BoxRenderable(renderer, {
      border: true,
      borderColor: '#444444',
      padding: 1,
      paddingLeft: 2,
      paddingRight: 2,
    });

    const text = new TextRenderable(renderer, {
      content: label,
    });

    box.add(text);
    buttonContainer.add(box);
    buttonBoxes.push(box);

    // Register with FocusManager
    focusManager.register({
      id: `button-${i}`,
      renderable: box,
      onFocus: () => {
        box.borderColor = '#00AAFF';
        status.content = `Focused: ${label}`;
        renderer.requestRender();
      },
      onBlur: () => {
        box.borderColor = '#444444';
        renderer.requestRender();
      },
      onActivate: () => {
        if (label === 'Quit') {
          cleanup();
        } else {
          status.content = `Activated: ${label}!`;
          // Flash effect
          box.backgroundColor = '#00AAFF';
          renderer.requestRender();
          setTimeout(() => {
            box.backgroundColor = undefined;
            renderer.requestRender();
          }, 100);
        }
      },
    });
  }

  root.add(status);

  // Instructions
  const instructions = new TextRenderable(renderer, {
    content: '\n[Tab/Shift+Tab] Navigate  [Enter] Activate  [q] Quit',
    color: '#666666',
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
    console.log('[OK] FocusManager test completed');
    console.log('');
    console.log('Phase 0 Validation: FocusManager prototype PASSED');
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
