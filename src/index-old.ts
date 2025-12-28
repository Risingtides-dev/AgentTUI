/**
 * AgentTUI - Multi-pane AI chat terminal interface
 *
 * Entry point for the application.
 */

import { createCliRenderer } from '@opentui/core';

// Placeholder for future implementation
async function main(): Promise<void> {
  /* eslint-disable no-console */
  console.log('AgentTUI v0.1.0');
  console.log('================');
  console.log('');
  console.log('Under Construction');
  console.log('');
  console.log('This is the entry point for AgentTUI.');
  console.log('Full implementation coming soon!');
  console.log('');
  console.log('Project Structure:');
  console.log('  src/components/  - UI components');
  console.log('  src/services/    - API & persistence');
  console.log('  src/state/       - State management');
  console.log('  src/utils/       - Utilities');
  console.log('');

  // Check for API key first (before OpenTUI messes with terminal)
  const apiKey = process.env['OPENROUTER_API_KEY'];
  if (apiKey) {
    const masked = `${apiKey.slice(0, 12)}...${apiKey.slice(-4)}`;
    console.log(`[OK] OPENROUTER_API_KEY found (${masked})`);
  } else {
    console.log('[WARN] OPENROUTER_API_KEY not set');
    console.log('  Set it with: export OPENROUTER_API_KEY=sk-or-...');
  }

  console.log('');

  // Validate OpenTUI is working
  try {
    const renderer = await createCliRenderer({
      targetFps: 60,
      useAlternateScreen: false,
    });

    console.log('[OK] OpenTUI renderer initialized');

    // Clean up
    renderer.destroy();
  } catch (error) {
    console.error('[FAIL] OpenTUI initialization failed:', error);
    process.exit(1);
  }

  console.log('');
  console.log('Run `bun run dev` to start development mode.');
  /* eslint-enable no-console */
}

main().catch((error: unknown) => {
  /* eslint-disable no-console */
  console.error('Fatal error:', error);
  /* eslint-enable no-console */
  process.exit(1);
});
