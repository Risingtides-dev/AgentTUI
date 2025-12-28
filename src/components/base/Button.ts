/**
 * Button Component
 * 
 * Interactive button with focus states, inspired by Bubble Tea patterns
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';
import { getTheme } from '../theme/Theme';

export interface ButtonOptions {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  disabled?: boolean;
  width?: number;
  padding?: number;
}

export class Button {
  private box: BoxRenderable;
  private text: TextRenderable;
  private _isFocused = false;
  private _isPressed = false;
  private options: ButtonOptions;
  private theme = getTheme();

  constructor(
    renderer: CliRenderer,
    options: ButtonOptions,
  ) {
    this.options = options;
    const { label, variant = 'primary', disabled = false, padding = 2 } = options;

    // Determine colors based on variant
    const colors = this.getVariantColors(variant);

    // Create container box
    this.box = new BoxRenderable(renderer, {
      border: true,
      borderColor: disabled ? this.theme.colors.border.default : colors.border,
      backgroundColor: disabled
        ? this.theme.colors.background.elevated
        : colors.background,
      padding,
      paddingLeft: padding + 1,
      paddingRight: padding + 1,
      ...(options.width && { width: options.width }),
    });

    // Create text
    const textColor = disabled
      ? this.theme.colors.text.dim
      : colors.text;
    this.text = new TextRenderable(renderer, {
      content: label,
      color: textColor,
    });

    this.box.add(this.text);
  }

  get renderable(): Renderable {
    return this.box;
  }

  get isFocused(): boolean {
    return this._isFocused;
  }

  get isPressed(): boolean {
    return this._isPressed;
  }

  setFocused(focused: boolean): void {
    if (this._isFocused === focused || this.options.disabled) return;

    this._isFocused = focused;
    const colors = this.getVariantColors(this.options.variant ?? 'primary');

    if (focused) {
      this.box.borderColor = this.theme.colors.border.focused;
      this.box.backgroundColor = colors.background;
    } else {
      this.box.borderColor = colors.border;
      this.box.backgroundColor = colors.background;
    }
  }

  setPressed(pressed: boolean): void {
    if (this._isPressed === pressed || this.options.disabled) return;

    this._isPressed = pressed;
    const colors = this.getVariantColors(this.options.variant ?? 'primary');

    if (pressed) {
      // Flash effect - brighter background
      this.box.backgroundColor = colors.active;
    } else {
      this.box.backgroundColor = colors.background;
    }
  }

  press(): void {
    if (this.options.disabled) return;

    // Visual feedback
    this.setPressed(true);
    setTimeout(() => {
      this.setPressed(false);
    }, 100);

    // Callback
    this.options.onPress?.();
  }

  setDisabled(disabled: boolean): void {
    this.options.disabled = disabled;
    const colors = this.getVariantColors(this.options.variant ?? 'primary');

    if (disabled) {
      this.box.borderColor = this.theme.colors.border.default;
      this.box.backgroundColor = this.theme.colors.background.elevated;
      this.text.color = this.theme.colors.text.dim;
    } else {
      this.box.borderColor = colors.border;
      this.box.backgroundColor = colors.background;
      this.text.color = colors.text;
    }
  }

  setLabel(label: string): void {
    this.options.label = label;
    this.text.content = label;
  }

  private getVariantColors(
    variant: 'primary' | 'secondary' | 'success' | 'warning' | 'error',
  ): {
    border: string;
    background: string;
    text: string;
    active: string;
  } {
    const theme = this.theme;
    switch (variant) {
      case 'primary':
        return {
          border: theme.colors.primary,
          background: theme.colors.background.elevated,
          text: theme.colors.primary,
          active: theme.colors.primary + '33', // Add transparency
        };
      case 'secondary':
        return {
          border: theme.colors.secondary,
          background: theme.colors.background.elevated,
          text: theme.colors.text.secondary,
          active: theme.colors.secondary + '33',
        };
      case 'success':
        return {
          border: theme.colors.success,
          background: theme.colors.background.elevated,
          text: theme.colors.success,
          active: theme.colors.success + '33',
        };
      case 'warning':
        return {
          border: theme.colors.warning,
          background: theme.colors.background.elevated,
          text: theme.colors.warning,
          active: theme.colors.warning + '33',
        };
      case 'error':
        return {
          border: theme.colors.error,
          background: theme.colors.background.elevated,
          text: theme.colors.error,
          active: theme.colors.error + '33',
        };
    }
  }
}
