/**
 * Progress Bar Component
 * 
 * Visual progress indicator inspired by Charm's progress components.
 * Supports percentage display, labels, and custom styling.
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';
import { defaultTheme } from '../../themes/default.js';

export interface ProgressBarOptions {
  width?: number;
  height?: number;
  showPercentage?: boolean;
  showLabel?: boolean;
  color?: string;
  backgroundColor?: string;
  label?: string;
}

export class ProgressBarRenderable extends BoxRenderable {
  private value: number = 0; // 0-100
  private label?: string;
  private showPercentage: boolean;
  private showLabel: boolean;
  private barColor: string;
  private bgColor: string;
  private barBox: BoxRenderable;
  private labelText?: TextRenderable;
  private percentageText?: TextRenderable;

  constructor(renderer: CliRenderer, options: ProgressBarOptions = {}) {
    super(renderer, {
      flexDirection: 'column',
      width: options.width ?? 40,
      height: options.height ?? 1,
      gap: 0,
    });

    this.showPercentage = options.showPercentage ?? true;
    this.showLabel = options.showLabel ?? true;
    this.barColor = options.color ?? defaultTheme.colors.primary;
    this.bgColor = options.backgroundColor ?? defaultTheme.colors.border;
    this.label = options.label;

    // Progress bar container
    this.barBox = new BoxRenderable(renderer, {
      flexDirection: 'row',
      height: options.height ?? 1,
      backgroundColor: this.bgColor,
      border: false,
    });
    this.add(this.barBox);

    // Label above bar
    if (this.showLabel && this.label) {
      this.labelText = new TextRenderable(renderer, {
        content: this.label,
        color: defaultTheme.colors.textSecondary,
      });
      this.add(this.labelText);
    }

    // Percentage text
    if (this.showPercentage) {
      this.percentageText = new TextRenderable(renderer, {
        content: '0%',
        color: defaultTheme.colors.textSecondary,
      });
      this.add(this.percentageText);
    }

    this.render();
  }

  /**
   * Set progress value (0-100)
   */
  setValue(value: number, label?: string): void {
    this.value = Math.max(0, Math.min(100, value));
    if (label !== undefined) {
      this.label = label;
    }
    this.render();
  }

  /**
   * Increment progress by amount
   */
  increment(amount: number): void {
    this.setValue(this.value + amount);
  }

  /**
   * Get current progress value
   */
  getValue(): number {
    return this.value;
  }

  /**
   * Render the progress bar
   */
  private render(): void {
    // Clear existing bar content
    this.barBox.clear();

    const barWidth = this.width ?? 40;
    const filled = Math.floor((this.value / 100) * barWidth);
    const empty = barWidth - filled;

    // Create filled portion
    if (filled > 0) {
      const filledBox = new BoxRenderable(this.renderer, {
        width: filled,
        height: 1,
        backgroundColor: this.barColor,
        border: false,
      });
      this.barBox.add(filledBox);
    }

    // Create empty portion
    if (empty > 0) {
      const emptyBox = new BoxRenderable(this.renderer, {
        width: empty,
        height: 1,
        backgroundColor: this.bgColor,
        border: false,
      });
      this.barBox.add(emptyBox);
    }

    // Update label
    if (this.labelText && this.label) {
      this.labelText.content = this.label;
    }

    // Update percentage
    if (this.percentageText) {
      this.percentageText.content = `${Math.round(this.value)}%`;
    }

    this.requestRender();
  }

  /**
   * Set custom label
   */
  setLabel(label: string): void {
    this.label = label;
    if (this.labelText) {
      this.labelText.content = label;
      this.requestRender();
    }
  }

  /**
   * Set bar color
   */
  setColor(color: string): void {
    this.barColor = color;
    this.render();
  }
}
