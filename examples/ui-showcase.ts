/**
 * UI Component Showcase
 * 
 * Demonstrates improved UI components inspired by Bubble Tea/Charm patterns.
 * 
 * Run with: bun run examples/ui-showcase.ts
 * 
 * Controls:
 *   Tab       - Navigate between components
 *   Space     - Toggle spinner
 *   Enter     - Increment progress bar
 *   q         - Quit
 */

import {
  createCliRenderer,
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';
import { SpinnerRenderable } from '../src/components/base/Spinner.js';
import { ProgressBarRenderable } from '../src/components/base/ProgressBar.js';
import { StatusBar } from '../src/components/layout/StatusBar.js';
import { ModalRenderable } from '../src/components/layout/Modal.js';
import { defaultTheme } from '../src/themes/default.js';

// FocusManager from focus-test.ts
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

  register(focusable: Focusable): void {
    this.focusables.push(focusable);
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
    const prevIndex =
      this.currentIndex <= 0
        ? this.focusables.length - 1
        : this.currentIndex - 1;
    this.focusIndex(prevIndex);
  }

  private focusIndex(index: number): void {
    const current = this.focusables[this.currentIndex];
    if (current) {
      current.onBlur?.();
    }
    this.currentIndex = index;
    const next = this.focusables[index];
    if (next) {
      next.onFocus?.();
    }
  }

  activate(): void {
    const current = this.focusables[this.currentIndex];
    if (current) {
      current.onActivate?.();
    }
  }
}

async function main(): Promise<void> {
  /* eslint-disable no-console */
  console.log('UI Component Showcase');
  console.log('====================');
  console.log('');
  console.log('Demonstrating improved UI components');
  console.log('inspired by Bubble Tea/Charm patterns');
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

  // Root container
  const root = new BoxRenderable(renderer, {
    flexDirection: 'column',
    backgroundColor: defaultTheme.colors.background,
    padding: 2,
    gap: 2,
  });
  renderer.root.add(root);

  // Title
  const title = new TextRenderable(renderer, {
    content: 'AgentTUI - UI Component Showcase',
    color: defaultTheme.colors.text,
  });
  root.add(title);

  // Demo section container
  const demoContainer = new BoxRenderable(renderer, {
    flexDirection: 'column',
    flexGrow: 1,
    gap: 2,
    border: true,
    borderColor: defaultTheme.colors.border,
    padding: 2,
  });
  root.add(demoContainer);

  // Spinner demo
  const spinnerSection = new BoxRenderable(renderer, {
    flexDirection: 'column',
    gap: 1,
    border: true,
    borderColor: defaultTheme.colors.border,
    padding: 1,
  });

  const spinnerLabel = new TextRenderable(renderer, {
    content: 'Spinner Component',
    color: defaultTheme.colors.textSecondary,
  });
  spinnerSection.add(spinnerLabel);

  const spinner = new SpinnerRenderable(renderer, {
    style: 'dots',
    label: 'Loading...',
    color: defaultTheme.colors.primary,
  });
  spinner.start();
  spinnerSection.add(spinner);

  // Progress bar demo
  const progressSection = new BoxRenderable(renderer, {
    flexDirection: 'column',
    gap: 1,
    border: true,
    borderColor: defaultTheme.colors.border,
    padding: 1,
  });

  const progressLabel = new TextRenderable(renderer, {
    content: 'Progress Bar Component',
    color: defaultTheme.colors.textSecondary,
  });
  progressSection.add(progressLabel);

  const progressBar = new ProgressBarRenderable(renderer, {
    width: 40,
    showPercentage: true,
    showLabel: true,
    label: 'Processing',
    color: defaultTheme.colors.primary,
  });
  progressBar.setValue(0);
  progressSection.add(progressBar);

  // Status bar
  const statusBar = new StatusBar(renderer);
  statusBar.update(
    'Demo Mode',
    'Press Tab to navigate, Space to toggle spinner, Enter to increment progress',
    ['Tab: Navigate', 'Space: Toggle', 'Enter: Action', 'q: Quit']
  );

  demoContainer.add(spinnerSection);
  demoContainer.add(progressSection);
  root.add(statusBar);

  // Register focusable components
  focusManager.register({
    id: 'spinner',
    renderable: spinnerSection,
    onFocus: () => {
      spinnerSection.borderColor = defaultTheme.colors.borderFocus;
      statusBar.setStatus('Spinner section focused');
      renderer.requestRender();
    },
    onBlur: () => {
      spinnerSection.borderColor = defaultTheme.colors.border;
      renderer.requestRender();
    },
    onActivate: () => {
      if (spinner.isRunning) {
        spinner.stop();
        statusBar.setStatus('Spinner stopped');
      } else {
        spinner.start();
        statusBar.setStatus('Spinner started');
      }
    },
  });

  focusManager.register({
    id: 'progress',
    renderable: progressSection,
    onFocus: () => {
      progressSection.borderColor = defaultTheme.colors.borderFocus;
      statusBar.setStatus('Progress bar section focused');
      renderer.requestRender();
    },
    onBlur: () => {
      progressSection.borderColor = defaultTheme.colors.border;
      renderer.requestRender();
    },
    onActivate: () => {
      const current = progressBar.getValue();
      const next = Math.min(100, current + 10);
      progressBar.setValue(next, `Processing ${next}%`);
      statusBar.setStatus(`Progress: ${next}%`);
    },
  });

  // Modal demo (triggered with 'm' key)
  let modal: ModalRenderable | null = null;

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
    } else if (key.name === 'space') {
      focusManager.activate();
    } else if (key.name === 'm') {
      // Show modal
      if (!modal) {
        const modalContent = new TextRenderable(renderer, {
          content: 'This is a modal dialog!\n\nPress Esc to close.',
          color: defaultTheme.colors.text,
        });
        modal = new ModalRenderable(renderer, modalContent, {
          title: 'Example Modal',
          width: 50,
          height: 10,
        });
        modal.setOnClose(() => {
          modal = null;
        });
        root.add(modal);
        renderer.requestRender();
      }
    } else if (key.name === 'escape' && modal) {
      modal.close();
      modal = null;
      renderer.requestRender();
    } else if (key.name === 'q') {
      cleanup();
    }
  });

  function cleanup(): void {
    spinner.stop();
    renderer.destroy();
    /* eslint-disable no-console */
    console.log('');
    console.log('[OK] UI showcase completed');
    console.log('');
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
