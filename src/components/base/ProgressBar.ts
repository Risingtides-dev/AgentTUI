/**
 * Progress Bar Component
 * 
 * Visual progress indicator, inspired by Charm's progress bar patterns
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';
import { getTheme } from '../theme/Theme';

export interface ProgressBarOptions {
  width?: number;
  showPercentage?: boolean;
  color?: string;
  backgroundColor?: string;
  label?: string;
}

export class ProgressBar {
  private container: BoxRenderable;
  private backgroundBox: BoxRenderable;
  private progressBox: BoxRenderable;
  private labelText?: TextRenderable;
  private percentageText?: TextRenderable;
  private theme = getTheme();
  private _value = 0; // 0-100
  private options: ProgressBarOptions;

  constructor(
    renderer: CliRenderer,
    options: ProgressBarOptions = {},
  ) {
    this.options = {
      width: 20,
      showPercentage: true,
      color: this.theme.colors.primary,
      backgroundColor: this.theme.colors.background.elevated,
      ...options,
    };

    // Main container
    this.container = new BoxRenderable(renderer, {
      flexDirection: 'column',
      gap: this.theme.spacing.xs,
    });

    // Label (if provided)
    if (this.options.label) {
      this.labelText = new TextRenderable(renderer, {
        content: this.options.label,
        color: this.theme.colors.text.secondary,
      });
      this.container.add(this.labelText);
    }

    // Progress bar container
    const barContainer = new BoxRenderable(renderer, {
      flexDirection: 'row',
      gap: this.theme.spacing.sm,
      alignItems: 'center',
    });

    // Background bar
    this.backgroundBox = new BoxRenderable(renderer, {
      width: this.options.width,
      height: 1,
      backgroundColor: this.options.backgroundColor,
      border: true,
      borderColor: this.theme.colors.border.default,
    });

    // Progress fill
    this.progressBox = new BoxRenderable(renderer, {
      width: 0,
      height: 1,
      backgroundColor: this.options.color,
    });

    this.backgroundBox.add(this.progressBox);
    barContainer.add(this.backgroundBox);

    // Percentage text (if enabled)
    if (this.options.showPercentage) {
      this.percentageText = new TextRenderable(renderer, {
        content: '0%',
        color: this.theme.colors.text.secondary,
      });
      barContainer.add(this.percentageText);
    }

    this.container.add(barContainer);
  }

  get renderable(): Renderable {
    return this.container;
  }

  get value(): number {
    return this._value;
  }

  setValue(value: number): void {
    this._value = Math.max(0, Math.min(100, value));
    this.updateDisplay();
  }

  private updateDisplay(): void {
    const width = this.options.width ?? 20;
    const progressWidth = Math.floor((this._value / 100) * width);
    this.progressBox.width = progressWidth;

    if (this.percentageText) {
      this.percentageText.content = `${Math.round(this._value)}%`;
    }
  }

  setLabel(label: string): void {
    if (this.labelText) {
      this.labelText.content = label;
    } else if (this.options.label !== undefined) {
      // Create label if it didn't exist
      const renderer = this.container['renderer'] as CliRenderer;
      this.labelText = new TextRenderable(renderer, {
        content: label,
        color: this.theme.colors.text.secondary,
      });
      this.container.add(this.labelText, 0); // Insert at beginning
    }
    this.options.label = label;
  }

  setColor(color: string): void {
    this.options.color = color;
    this.progressBox.backgroundColor = color;
  }
}
