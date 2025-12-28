/**
 * Progress bar utilities for terminal output
 * 
 * Provides visual progress indicators for long-running operations
 */

import chalk from 'chalk';

export interface ProgressOptions {
  total: number;
  width?: number;
  format?: string;
  showPercentage?: boolean;
  showValue?: boolean;
  completedChar?: string;
  incompleteChar?: string;
  barColor?: string;
  percentageColor?: string;
}

export class ProgressBar {
  private current = 0;
  private total: number;
  private width: number;
  private format: string;
  private showPercentage: boolean;
  private showValue: boolean;
  private completedChar: string;
  private incompleteChar: string;
  private barColor: string;
  private percentageColor: string;

  constructor(options: ProgressOptions) {
    this.total = options.total;
    this.width = options.width || 40;
    this.format = options.format || '{bar} {percentage}';
    this.showPercentage = options.showPercentage !== false;
    this.showValue = options.showValue !== false;
    this.completedChar = options.completedChar || '█';
    this.incompleteChar = options.incompleteChar || '░';
    this.barColor = options.barColor || '#00AAFF';
    this.percentageColor = options.percentageColor || '#00FF00';
  }

  /**
   * Update progress
   */
  update(current: number): void {
    this.current = Math.min(Math.max(0, current), this.total);
  }

  /**
   * Increment progress
   */
  increment(amount = 1): void {
    this.update(this.current + amount);
  }

  /**
   * Render the progress bar
   */
  render(): string {
    const percentage = this.total > 0 ? (this.current / this.total) * 100 : 0;
    const completed = Math.floor((percentage / 100) * this.width);
    const incomplete = this.width - completed;

    const bar = chalk.hex(this.barColor)(
      this.completedChar.repeat(completed)
    ) + chalk.gray(
      this.incompleteChar.repeat(incomplete)
    );

    let result = this.format;

    // Replace placeholders
    result = result.replace('{bar}', bar);
    
    if (this.showPercentage) {
      const percentageText = `${percentage.toFixed(1)}%`.padStart(6);
      result = result.replace('{percentage}', chalk.hex(this.percentageColor)(percentageText));
    } else {
      result = result.replace('{percentage}', '');
    }

    if (this.showValue) {
      result = result.replace('{value}', `${this.current}/${this.total}`);
    } else {
      result = result.replace('{value}', '');
    }

    return result.trim();
  }

  /**
   * Get current progress value
   */
  get value(): number {
    return this.current;
  }

  /**
   * Check if progress is complete
   */
  get isComplete(): boolean {
    return this.current >= this.total;
  }
}

/**
 * Create a simple progress bar
 */
export function createProgressBar(total: number, options?: Partial<ProgressOptions>): ProgressBar {
  return new ProgressBar({ total, ...options });
}

/**
 * Render a progress bar inline (for use in status messages)
 */
export function renderInlineProgress(current: number, total: number, width = 20): string {
  const percentage = total > 0 ? (current / total) * 100 : 0;
  const completed = Math.floor((percentage / 100) * width);
  const incomplete = width - completed;

  const bar = chalk.cyan('█'.repeat(completed)) + chalk.gray('░'.repeat(incomplete));
  const percent = chalk.green(`${percentage.toFixed(0)}%`.padStart(4));

  return `[${bar}] ${percent}`;
}
