/**
 * AgentTUI - Multi-pane AI chat terminal interface
 *
 * Entry point for the application.
 */

import { createCliRenderer } from '@opentui/core';

// Placeholder for future implementation
async function main(): Promise<void> {
  console.log('AgentTUI v0.1.0');
  console.log('================');
  console.log('');
  console.log('🚧 Under Construction');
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

  // Validate OpenTUI is working
  try {
    const renderer = createCliRenderer({
      fps: 60,
      fullScreen: false,
    });

    console.log('✓ OpenTUI renderer initialized');

    // Clean up
    renderer.destroy();
  } catch (error) {
    console.error('✗ OpenTUI initialization failed:', error);
    process.exit(1);
  }

  // Check for API key
  const apiKey = process.env['OPENROUTER_API_KEY'];
  if (apiKey) {
    console.log('✓ OPENROUTER_API_KEY found');
  } else {
    console.log('⚠ OPENROUTER_API_KEY not set');
    console.log('  Set it with: export OPENROUTER_API_KEY=sk-or-...');
  }

  console.log('');
  console.log('Run `bun run dev` to start development mode.');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
