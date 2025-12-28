/**
 * Spinner Component
 * 
 * Animated loading indicator inspired by Charm's spinner patterns.
 * Provides multiple animation styles for different contexts.
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';

export type SpinnerStyle = 'dots' | 'line' | 'pulse' | 'bounce';

const SPINNER_FRAMES: Record<SpinnerStyle, string[]> = {
  dots: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
  line: ['▱', '▰', '▱', '▰'],
  pulse: ['●', '○', '●', '○'],
  bounce: ['⠁', '⠂', '⠄', '⠂'],
};

export interface SpinnerOptions {
  style?: SpinnerStyle;
  label?: string;
  color?: string;
  speed?: number; // milliseconds per frame
}

export class SpinnerRenderable extends BoxRenderable {
  private style: SpinnerStyle;
  private frames: string[];
  private currentFrame = 0;
  private interval?: NodeJS.Timeout;
  private labelText?: TextRenderable;
  private spinnerText: TextRenderable;
  private speed: number;
  private _isRunning = false;

  constructor(renderer: CliRenderer, options: SpinnerOptions = {}) {
    super(renderer, {
      flexDirection: 'row',
      alignItems: 'center',
      gap: options.label ? 2 : 0,
    });

    this.style = options.style ?? 'dots';
    this.frames = SPINNER_FRAMES[this.style];
    this.speed = options.speed ?? 100;

    // Spinner character
    this.spinnerText = new TextRenderable(renderer, {
      content: this.frames[0] ?? '',
      color: options.color,
    });
    this.add(this.spinnerText);

    // Optional label
    if (options.label) {
      this.labelText = new TextRenderable(renderer, {
        content: options.label,
        color: options.color,
      });
      this.add(this.labelText);
    }
  }

  /**
   * Start the spinner animation
   */
  start(): void {
    if (this._isRunning) {
      return;
    }

    this._isRunning = true;
    this.interval = setInterval(() => {
      this.currentFrame = (this.currentFrame + 1) % this.frames.length;
      this.updateFrame();
    }, this.speed);
  }

  /**
   * Stop the spinner animation
   */
  stop(): void {
    if (!this._isRunning) {
      return;
    }

    this._isRunning = false;
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = undefined;
    }
  }

  /**
   * Update the spinner frame
   */
  private updateFrame(): void {
    const frame = this.frames[this.currentFrame];
    if (frame) {
      this.spinnerText.content = frame;
      this.requestRender();
    }
  }

  /**
   * Update the label text
   */
  setLabel(label: string): void {
    if (this.labelText) {
      this.labelText.content = label;
      this.requestRender();
    }
  }

  /**
   * Change spinner style
   */
  setStyle(style: SpinnerStyle): void {
    this.style = style;
    this.frames = SPINNER_FRAMES[style];
    this.currentFrame = 0;
    this.updateFrame();
  }

  /**
   * Check if spinner is running
   */
  get isRunning(): boolean {
    return this._isRunning;
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.stop();
    super.destroy();
  }
}
