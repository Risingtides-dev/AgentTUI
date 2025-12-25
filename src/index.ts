/**
 * AgentTUI - Multi-pane AI chat terminal interface
 *
 * Entry point for the application.
 */

import { createCliRenderer } from '@opentui/core';
import { AppShell } from './components/layout/AppShell';
import { useAppStore } from './state/app-state';
import { getAPIKey, maskAPIKey } from './services/api-key';

async function main(): Promise<void> {
  /* eslint-disable no-console */
  // Check for API key first (before OpenTUI messes with terminal)
  try {
    const apiKey = await getAPIKey();
    const masked = maskAPIKey(apiKey);
    console.log(`[OK] API key found (${masked})`);
  } catch (error) {
    console.warn('[WARN] API key not found');
    console.warn('  Set it with: agenttui config set-key <key>');
    console.warn('  Or use: export OPENROUTER_API_KEY=sk-or-...');
    console.warn('');
    console.warn('Continuing without API key (some features will be disabled)');
  }

  console.log('');

  // Initialize OpenTUI renderer
  let renderer;
  try {
    renderer = await createCliRenderer({
      targetFps: 60,
      useAlternateScreen: true,
      exitOnCtrlC: true,
    });
  } catch (error) {
    console.error('[FAIL] OpenTUI initialization failed:', error);
    process.exit(1);
  }

  // Initialize application state
  const store = useAppStore.getState();

  // Create initial pane and session
  const sessionId = store.createSession();
  store.createPane(sessionId);

  // Create AppShell
  const appShell = new AppShell({ renderer });

  // Render placeholder if no panes have content yet
  appShell.renderPlaceholder();

  // Set up cleanup
  const cleanup = (): void => {
    appShell.destroy();
    renderer.destroy();
    console.log('\n[OK] AgentTUI shutdown complete\n');
    process.exit(0);
  };

  // Handle process signals
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  // Start rendering
  renderer.start();

  console.log('[OK] AgentTUI started');
  console.log('Press Ctrl+C to exit\n');
  /* eslint-enable no-console */
}

main().catch((error: unknown) => {
  /* eslint-disable no-console */
  console.error('Fatal error:', error);
  /* eslint-enable no-console */
  process.exit(1);
});
