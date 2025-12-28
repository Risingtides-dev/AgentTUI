/**
 * AgentTUI - Multi-pane AI chat terminal interface
 *
 * Entry point for the application.
 */

import { createCliRenderer } from '@opentui/core';
import { showcaseUI } from './components/UIShowcase';
import chalk from 'chalk';

// Placeholder for future implementation
async function main(): Promise<void> {
  /* eslint-disable no-console */
  const args = process.argv.slice(2);
  const showUI = args.includes('--showcase') || args.includes('--ui');

  // If showcase mode, run UI demonstration
  if (showUI) {
    await showcaseUI();
    return;
  }

  console.log(chalk.bold.cyan('AgentTUI v0.1.0'));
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
    console.log(chalk.green(`[OK]`) + ` OPENROUTER_API_KEY found (${masked})`);
  } else {
    console.log(chalk.yellow('[WARN]') + ' OPENROUTER_API_KEY not set');
    console.log('  Set it with: export OPENROUTER_API_KEY=sk-or-...');
  }

  console.log('');

  // Validate OpenTUI is working
  try {
    const renderer = await createCliRenderer({
      targetFps: 60,
      useAlternateScreen: false,
    });

    console.log(chalk.green('[OK]') + ' OpenTUI renderer initialized');

    // Clean up
    renderer.destroy();
  } catch (error) {
    console.error(chalk.red('[FAIL]') + ' OpenTUI initialization failed:', error);
    process.exit(1);
  }

  console.log('');
  console.log('Commands:');
  console.log('  bun run dev              - Start development mode');
  console.log('  bun run src/index.ts --showcase  - View UI improvements showcase');
  console.log('');
  /* eslint-enable no-console */
}

main().catch((error: unknown) => {
  /* eslint-disable no-console */
  console.error('Fatal error:', error);
  /* eslint-enable no-console */
  process.exit(1);
});
