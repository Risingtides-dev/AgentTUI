/**
 * Enhanced Input Component
 * 
 * Provides better input handling with history, autocomplete, and validation
 */

import readline from 'readline';
import chalk from 'chalk';

export interface InputOptions {
  prompt?: string;
  history?: string[];
  autocomplete?: (input: string) => string[];
  validate?: (input: string) => { valid: boolean; error?: string };
  multiline?: boolean;
  placeholder?: string;
}

export class EnhancedInput {
  private history: string[] = [];
  private historyIndex = -1;

  constructor(private options: InputOptions = {}) {
    if (options.history) {
      this.history = [...options.history];
    }
  }

  /**
   * Read input from user with enhanced features
   */
  async read(): Promise<string> {
    return new Promise((resolve) => {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        completer: this.options.autocomplete
          ? (line: string) => {
              const suggestions = this.options.autocomplete!(line);
              return [suggestions, line];
            }
          : undefined,
      });

      const prompt = this.options.prompt || '> ';
      rl.setPrompt(prompt);

      // Handle history navigation
      const handleKeypress = (_char: string, key: { name: string; ctrl: boolean }) => {
        if (key.name === 'up' && this.history.length > 0) {
          if (this.historyIndex === -1) {
            this.historyIndex = this.history.length;
          }
          if (this.historyIndex > 0) {
            this.historyIndex--;
            // Note: readline doesn't support direct line manipulation
            // History navigation would need a custom implementation
          }
          return;
        }

        if (key.name === 'down' && this.historyIndex >= 0) {
          if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
          } else {
            this.historyIndex = -1;
          }
          return;
        }

        if (key.name === 'tab' && this.options.autocomplete) {
          // Tab completion is handled by readline's completer
          return;
        }
      };

      process.stdin.on('keypress', handleKeypress);

      rl.prompt();

      rl.on('line', (input: string) => {
        // Validate input if validator provided
        if (this.options.validate) {
          const validation = this.options.validate(input);
          if (!validation.valid) {
            console.log(chalk.red(`Error: ${validation.error || 'Invalid input'}`));
            rl.prompt();
            return;
          }
        }

        // Add to history
        if (input.trim() && !this.history.includes(input)) {
          this.history.push(input);
          if (this.history.length > 100) {
            this.history.shift();
          }
        }

        // Clean up
        process.stdin.removeListener('keypress', handleKeypress);
        rl.close();

        resolve(input);
      });

      rl.on('SIGINT', () => {
        process.stdin.removeListener('keypress', handleKeypress);
        rl.close();
        process.exit(0);
      });
    });
  }

  /**
   * Add entry to history
   */
  addToHistory(entry: string): void {
    if (entry.trim() && !this.history.includes(entry)) {
      this.history.push(entry);
      if (this.history.length > 100) {
        this.history.shift();
      }
    }
  }

  /**
   * Get history
   */
  getHistory(): readonly string[] {
    return [...this.history];
  }

  /**
   * Clear history
   */
  clearHistory(): void {
    this.history = [];
    this.historyIndex = -1;
  }
}

/**
 * Simple input helper with history
 */
export async function readInput(prompt = '> ', options?: Partial<InputOptions>): Promise<string> {
  const input = new EnhancedInput({ prompt, ...options });
  return input.read();
}
