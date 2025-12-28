/**
 * UI Showcase Component
 * 
 * Demonstrates the enhanced UI components and styling
 */

import { createCliRenderer } from '@opentui/core';
import { styleText, createBorderedBox, styles, applyStyle } from '../utils/styling';
import { renderMarkdown, renderCodeBlock } from '../utils/markdown';
import { withSpinner } from '../utils/spinner';
import { createProgressBar, renderInlineProgress } from '../utils/progress';
import chalk from 'chalk';

export async function showcaseUI(): Promise<void> {
  const renderer = await createCliRenderer({
    targetFps: 60,
    useAlternateScreen: true,
  });

  try {
    // Clear screen
    console.clear();

    // Title
    console.log('\n');
    console.log(createBorderedBox(
      ' AgentTUI - Enhanced UI Showcase ',
      {
        border: 'double',
        borderColor: '#00AAFF',
        width: 70,
        title: 'AgentTUI UI Improvements',
      }
    ));
    console.log('\n');

    // 1. Styling Examples
    console.log(chalk.bold.cyan('1. Enhanced Styling System'));
    console.log('─'.repeat(70));
    console.log(styleText('Bold text with custom colors', { bold: true, foreground: '#00FF00' }));
    console.log(styleText('Dimmed text', { dim: true }));
    console.log(styleText('Underlined text', { underline: true }));
    console.log(applyStyle('User message style', 'userMessage'));
    console.log(applyStyle('Assistant message style', 'assistantMessage'));
    console.log(applyStyle('Error message', 'error'));
    console.log(applyStyle('Success message', 'success'));
    console.log(applyStyle('Warning message', 'warning'));
    console.log(applyStyle('Info message', 'info'));
    console.log('\n');

    // 2. Bordered Boxes
    console.log(chalk.bold.cyan('2. Bordered Boxes'));
    console.log('─'.repeat(70));
    console.log(createBorderedBox(
      'This is a rounded border box\nwith multiple lines\nof content',
      { border: 'rounded', borderColor: '#00AAFF', width: 50 }
    ));
    console.log('\n');
    console.log(createBorderedBox(
      'This is a double border box',
      { border: 'double', borderColor: '#00FF00', width: 50 }
    ));
    console.log('\n');

    // 3. Markdown Rendering
    console.log(chalk.bold.cyan('3. Markdown Rendering'));
    console.log('─'.repeat(70));
    const markdownContent = `
# Heading 1
## Heading 2

This is **bold text** and this is *italic text*.

Here's some \`inline code\` and a [link](https://example.com).

- List item 1
- List item 2
- List item 3

> This is a blockquote
> with multiple lines
    `.trim();
    console.log(renderMarkdown(markdownContent));
    console.log('\n');

    // 4. Code Block Rendering
    console.log(chalk.bold.cyan('4. Syntax Highlighted Code Blocks'));
    console.log('─'.repeat(70));
    const jsCode = `
function greet(name: string) {
  const message = \`Hello, \${name}!\`;
  console.log(message);
  return message;
}
    `.trim();
    console.log(renderCodeBlock(jsCode, 'typescript'));
    console.log('\n');

    const pythonCode = `
def greet(name: str) -> str:
    message = f"Hello, {name}!"
    print(message)
    return message
    `.trim();
    console.log(renderCodeBlock(pythonCode, 'python'));
    console.log('\n');

    // 5. Progress Bars
    console.log(chalk.bold.cyan('5. Progress Indicators'));
    console.log('─'.repeat(70));
    const progressBar = createProgressBar(100, {
      width: 40,
      format: '{bar} {percentage} ({value})',
    });

    // Simulate progress
    for (let i = 0; i <= 100; i += 10) {
      progressBar.update(i);
      process.stdout.write('\r' + progressBar.render());
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    console.log('\n\n');

    // Inline progress
    console.log('Inline progress:', renderInlineProgress(75, 100));
    console.log('\n');

    // 6. Spinner Demo (simulated)
    console.log(chalk.bold.cyan('6. Loading Spinners'));
    console.log('─'.repeat(70));
    console.log('Spinner would appear here during async operations');
    console.log('Example: "⠋ Streaming response..."');
    console.log('\n');

    // 7. Tool Call Card Example
    console.log(chalk.bold.cyan('7. Tool Call Card'));
    console.log('─'.repeat(70));
    const toolCallCard = createBorderedBox(
      `Tool: write_file\n` +
      `Path: src/utils/example.ts\n` +
      `Risk Level: ${chalk.yellow('MEDIUM')}\n\n` +
      `${chalk.dim('Content preview:')}\n` +
      `${renderCodeBlock('export const example = "Hello";', 'typescript')}`,
      {
        border: 'rounded',
        borderColor: '#FFAA00',
        width: 60,
        title: 'Tool Call Approval Required',
      }
    );
    console.log(toolCallCard);
    console.log('\n');

    // 8. Message Styles
    console.log(chalk.bold.cyan('8. Message Styles'));
    console.log('─'.repeat(70));
    
    const userMsg = createBorderedBox(
      'User: How do I implement authentication?',
      { ...styles.userMessage, border: 'rounded', borderColor: '#00AAFF', width: 60 }
    );
    console.log(userMsg);
    console.log('\n');

    const assistantMsg = createBorderedBox(
      renderMarkdown('**Assistant:** Here\'s how to implement authentication:\n\n1. Install dependencies\n2. Set up middleware\n3. Configure routes'),
      { ...styles.assistantMessage, border: 'rounded', borderColor: '#00FF00', width: 60 }
    );
    console.log(assistantMsg);
    console.log('\n');

    // Summary
    console.log(chalk.bold.cyan('Summary'));
    console.log('─'.repeat(70));
    console.log(applyStyle('✓', 'success') + ' Enhanced styling system with Charsm-inspired API');
    console.log(applyStyle('✓', 'success') + ' Markdown rendering with syntax highlighting');
    console.log(applyStyle('✓', 'success') + ' Progress bars and loading indicators');
    console.log(applyStyle('✓', 'success') + ' Bordered boxes with multiple styles');
    console.log(applyStyle('✓', 'success') + ' Rich text formatting and colors');
    console.log('\n');

    console.log(chalk.dim('Press any key to exit...'));
    
    // Wait for keypress
    await new Promise<void>((resolve) => {
      process.stdin.setRawMode(true);
      process.stdin.resume();
      process.stdin.once('data', () => {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        resolve();
      });
    });

  } finally {
    renderer.destroy();
  }
}

/**
 * Demonstrate spinner with async operation
 */
export async function demonstrateSpinner(): Promise<void> {
  console.log('\n');
  console.log(chalk.bold.cyan('Spinner Demonstration'));
  console.log('─'.repeat(70));

  await withSpinner(
    'Loading data...',
    async () => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      return { data: 'example' };
    },
    'Data loaded successfully!'
  );

  console.log('\n');
}
