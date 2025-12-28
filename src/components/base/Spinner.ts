/**
 * Spinner Component
 * 
 * Loading indicator with animated spinner, inspired by Charm's spinner patterns
 */

import {
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';
import { getTheme } from '../theme/Theme';

const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

export interface SpinnerOptions {
  label?: string;
  color?: string;
  speed?: number; // Milliseconds per frame
}

export class Spinner {
  private text: TextRenderable;
  private frameIndex = 0;
  private intervalId?: NodeJS.Timeout;
  private theme = getTheme();
  private options: SpinnerOptions;

  constructor(
    renderer: CliRenderer,
    options: SpinnerOptions = {},
  ) {
    this.options = {
      speed: 100,
      color: this.theme.colors.primary,
      ...options,
    };

    const displayText = this.options.label
      ? `${SPINNER_FRAMES[0]} ${this.options.label}`
      : SPINNER_FRAMES[0];

    this.text = new TextRenderable(renderer, {
      content: displayText,
      color: this.options.color,
    });
  }

  get renderable(): Renderable {
    return this.text;
  }

  start(): void {
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      this.frameIndex = (this.frameIndex + 1) % SPINNER_FRAMES.length;
      const frame = SPINNER_FRAMES[this.frameIndex];
      const displayText = this.options.label
        ? `${frame} ${this.options.label}`
        : frame;
      this.text.content = displayText;
      this.text.requestRender?.();
    }, this.options.speed);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
  }

  setLabel(label: string): void {
    this.options.label = label;
    const frame = SPINNER_FRAMES[this.frameIndex];
    this.text.content = label ? `${frame} ${label}` : frame;
  }

  destroy(): void {
    this.stop();
  }
}
