/**
 * UI Components Demo
 * 
 * Showcase of improved UI components inspired by Bubble Tea/Charm patterns
 * 
 * Run with: bun run examples/ui-components-demo.ts
 * 
 * Controls:
 *   Tab       - Navigate between buttons
 *   Enter     - Activate button
 *   Space     - Toggle spinner
 *   Esc       - Close modal
 *   q         - Quit
 */

import { createCliRenderer } from '@opentui/core';
import {
  Button,
  Card,
  Badge,
  Spinner,
  ProgressBar,
  Modal,
  getTheme,
} from '../src/components';

async function main(): Promise<void> {
  /* eslint-disable no-console */
  console.log('UI Components Demo');
  console.log('==================');
  console.log('');
  console.log('Showcasing improved UI components');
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

  const theme = getTheme();

  // Root container
  const root = new (await import('@opentui/core')).BoxRenderable(renderer, {
    flexDirection: 'column',
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  });
  renderer.root.add(root);

  // Title
  const title = new (await import('@opentui/core')).TextRenderable(renderer, {
    content: 'AgentTUI - Improved UI Components Demo',
    color: theme.colors.primary,
  });
  root.add(title);

  // Status line
  const status = new (await import('@opentui/core')).TextRenderable(renderer, {
    content: 'Status: Ready',
    color: theme.colors.text.secondary,
  });
  root.add(status);

  // Buttons section
  const buttonsCard = new Card(renderer, {
    title: 'Buttons',
    padding: theme.spacing.md,
  });

  const buttonContainer = new (await import('@opentui/core')).BoxRenderable(
    renderer,
    {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      flexWrap: 'wrap',
    },
  );

  const primaryBtn = new Button(renderer, {
    label: 'Primary',
    variant: 'primary',
    onPress: () => {
      status.content = 'Primary button pressed!';
      renderer.requestRender();
    },
  });

  const successBtn = new Button(renderer, {
    label: 'Success',
    variant: 'success',
    onPress: () => {
      status.content = 'Success button pressed!';
      renderer.requestRender();
    },
  });

  const warningBtn = new Button(renderer, {
    label: 'Warning',
    variant: 'warning',
    onPress: () => {
      status.content = 'Warning button pressed!';
      renderer.requestRender();
    },
  });

  const errorBtn = new Button(renderer, {
    label: 'Error',
    variant: 'error',
    onPress: () => {
      status.content = 'Error button pressed!';
      renderer.requestRender();
    },
  });

  const disabledBtn = new Button(renderer, {
    label: 'Disabled',
    variant: 'secondary',
    disabled: true,
  });

  buttonContainer.add(primaryBtn.renderable);
  buttonContainer.add(successBtn.renderable);
  buttonContainer.add(warningBtn.renderable);
  buttonContainer.add(errorBtn.renderable);
  buttonContainer.add(disabledBtn.renderable);
  buttonsCard.add(buttonContainer);
  root.add(buttonsCard.renderable);

  // Badges section
  const badgesCard = new Card(renderer, {
    title: 'Badges',
    padding: theme.spacing.md,
  });

  const badgeContainer = new (await import('@opentui/core')).BoxRenderable(
    renderer,
    {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      flexWrap: 'wrap',
    },
  );

  const badges = [
    new Badge(renderer, { label: 'Primary', variant: 'primary' }),
    new Badge(renderer, { label: 'Success', variant: 'success', icon: '✓' }),
    new Badge(renderer, { label: 'Warning', variant: 'warning', icon: '⚠' }),
    new Badge(renderer, { label: 'Error', variant: 'error', icon: '✗' }),
    new Badge(renderer, { label: 'Info', variant: 'info', icon: 'ℹ' }),
  ];

  badges.forEach((badge) => badgeContainer.add(badge.renderable));
  badgesCard.add(badgeContainer);
  root.add(badgesCard.renderable);

  // Spinner section
  const spinnerCard = new Card(renderer, {
    title: 'Spinner',
    padding: theme.spacing.md,
  });

  const spinner = new Spinner(renderer, {
    label: 'Loading...',
    color: theme.colors.primary,
  });
  spinnerCard.add(spinner.renderable);
  root.add(spinnerCard.renderable);

  // Progress bar section
  const progressCard = new Card(renderer, {
    title: 'Progress Bar',
    padding: theme.spacing.md,
  });

  const progressBar = new ProgressBar(renderer, {
    width: 40,
    label: 'Task Progress',
    showPercentage: true,
  });
  progressCard.add(progressBar.renderable);
  root.add(progressCard.renderable);

  // Simulate progress
  let progressValue = 0;
  const progressInterval = setInterval(() => {
    progressValue = (progressValue + 2) % 101;
    progressBar.setValue(progressValue);
    renderer.requestRender();
  }, 100);

  // Modal
  const modal = new Modal(renderer, {
    title: 'Example Modal',
    width: 50,
    height: 15,
    onClose: () => {
      status.content = 'Modal closed';
      renderer.requestRender();
    },
  });

  const modalContent = new (await import('@opentui/core')).TextRenderable(
    renderer,
    {
      content:
        'This is a modal dialog.\n\nPress Escape to close.\n\nModals are useful for:\n- Confirmations\n- Forms\n- Detailed views',
      color: theme.colors.text.primary,
    },
  );
  modal.add(modalContent);
  renderer.root.add(modal.renderable);

  // Focus management
  const focusables = [primaryBtn, successBtn, warningBtn, errorBtn];
  let currentFocus = 0;

  const updateFocus = (): void => {
    focusables.forEach((btn, idx) => {
      btn.setFocused(idx === currentFocus);
    });
    renderer.requestRender();
  };

  updateFocus();

  // Keyboard handling
  renderer.keyInput.on('keypress', (key) => {
    if (key.name === 'tab') {
      if (key.shift) {
        currentFocus =
          currentFocus <= 0 ? focusables.length - 1 : currentFocus - 1;
      } else {
        currentFocus = (currentFocus + 1) % focusables.length;
      }
      updateFocus();
    } else if (key.name === 'return' || key.name === 'enter') {
      if (modal.renderable['display'] === 'flex') {
        // Modal is open, close it
        modal.hide();
        renderer.requestRender();
      } else {
        focusables[currentFocus]?.press();
      }
    } else if (key.name === 'space') {
      // Toggle spinner
      if (spinner['intervalId']) {
        spinner.stop();
        status.content = 'Spinner stopped';
      } else {
        spinner.start();
        status.content = 'Spinner started';
      }
      renderer.requestRender();
    } else if (key.name === 'escape') {
      modal.handleEscape();
      renderer.requestRender();
    } else if (key.name === 'm') {
      // Toggle modal
      modal.toggle();
      renderer.requestRender();
    } else if (key.name === 'q') {
      cleanup();
    }
  });

  // Start spinner
  spinner.start();

  function cleanup(): void {
    spinner.stop();
    clearInterval(progressInterval);
    renderer.destroy();
    /* eslint-disable no-console */
    console.log('');
    console.log('[OK] UI Components demo completed');
    console.log('');
    console.log('Key improvements:');
    console.log('  ✓ Theme system with semantic colors');
    console.log('  ✓ Reusable base components');
    console.log('  ✓ Loading indicators');
    console.log('  ✓ Progress feedback');
    console.log('  ✓ Modal dialogs');
    console.log('  ✓ Consistent styling');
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
