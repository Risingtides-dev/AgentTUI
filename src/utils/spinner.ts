/**
 * Loading spinner utilities using Ora
 * 
 * Provides visual feedback for async operations
 */

import ora, { type Ora } from 'ora';

export class LoadingSpinner {
  private spinner: Ora | null = null;
  private isActive = false;

  /**
   * Start a spinner with a message
   */
  start(message: string): void {
    if (this.spinner) {
      this.spinner.text = message;
      return;
    }

    this.spinner = ora({
      text: message,
      spinner: 'dots',
      color: 'cyan',
    }).start();

    this.isActive = true;
  }

  /**
   * Update the spinner message
   */
  update(message: string): void {
    if (this.spinner && this.isActive) {
      this.spinner.text = message;
    }
  }

  /**
   * Stop spinner with success
   */
  succeed(message?: string): void {
    if (this.spinner && this.isActive) {
      this.spinner.succeed(message);
      this.spinner = null;
      this.isActive = false;
    }
  }

  /**
   * Stop spinner with failure
   */
  fail(message?: string): void {
    if (this.spinner && this.isActive) {
      this.spinner.fail(message);
      this.spinner = null;
      this.isActive = false;
    }
  }

  /**
   * Stop spinner with warning
   */
  warn(message?: string): void {
    if (this.spinner && this.isActive) {
      this.spinner.warn(message);
      this.spinner = null;
      this.isActive = false;
    }
  }

  /**
   * Stop spinner with info
   */
  info(message?: string): void {
    if (this.spinner && this.isActive) {
      this.spinner.info(message);
      this.spinner = null;
      this.isActive = false;
    }
  }

  /**
   * Stop spinner without any status
   */
  stop(): void {
    if (this.spinner && this.isActive) {
      this.spinner.stop();
      this.spinner = null;
      this.isActive = false;
    }
  }

  /**
   * Check if spinner is active
   */
  get active(): boolean {
    return this.isActive;
  }
}

/**
 * Global spinner instances for common operations
 */
export const spinners = {
  stream: new LoadingSpinner(),
  tool: new LoadingSpinner(),
  api: new LoadingSpinner(),
  general: new LoadingSpinner(),
};

/**
 * Create a spinner with custom options
 */
export function createSpinner(message: string, _options?: {
  spinner?: string;
  color?: 'black' | 'red' | 'green' | 'yellow' | 'blue' | 'magenta' | 'cyan' | 'white' | 'gray';
}): LoadingSpinner {
  const spinner = new LoadingSpinner();
  spinner.start(message);
  return spinner;
}

/**
 * Execute async function with spinner feedback
 */
export async function withSpinner<T>(
  message: string,
  fn: () => Promise<T>,
  successMessage?: string
): Promise<T> {
  const spinner = createSpinner(message);
  try {
    const result = await fn();
    spinner.succeed(successMessage || 'Done');
    return result;
  } catch (error) {
    spinner.fail(error instanceof Error ? error.message : 'Failed');
    throw error;
  }
}
