/**
 * Enhanced Button component with focus states and keyboard support
 * Inspired by modern TUI patterns and Charm's button components
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';
import { colors, spacing } from '../../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shortcut?: string; // Keyboard shortcut hint (e.g., "Enter")
  disabled?: boolean;
}

export interface ButtonCallbacks {
  onFocus?: () => void;
  onBlur?: () => void;
  onClick?: () => void;
}

export class Button extends BoxRenderable {
  private textComponent: TextRenderable;
  private shortcutComponent?: TextRenderable;
  private variant: ButtonVariant;
  private size: ButtonSize;
  private disabled: boolean;
  private isFocused = false;
  private callbacks: ButtonCallbacks;

  constructor(
    renderer: CliRenderer,
    label: string,
    options: ButtonOptions = {},
    callbacks: ButtonCallbacks = {},
  ) {
    const {
      variant = 'primary',
      size = 'md',
      shortcut,
      disabled = false,
    } = options;

    // Size-based padding
    const paddingY = size === 'sm' ? spacing.xs : size === 'lg' ? spacing.sm : spacing.xs;
    const paddingX = size === 'sm' ? spacing.md : size === 'lg' ? spacing.xl : spacing.lg;

    // Variant-based colors
    const variantColors = getButtonColors(variant, disabled);

    super(renderer, {
      backgroundColor: variantColors.bg,
      borderColor: variantColors.border,
      border: true,
      padding: paddingY,
      paddingLeft: paddingX,
      paddingRight: paddingX,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
    });

    this.variant = variant;
    this.size = size;
    this.disabled = disabled;
    this.callbacks = callbacks;

    // Create text component
    this.textComponent = new TextRenderable(renderer, {
      content: label,
      color: variantColors.text,
    });
    this.add(this.textComponent);

    // Create shortcut hint if provided
    if (shortcut) {
      this.shortcutComponent = new TextRenderable(renderer, {
        content: `[${shortcut}]`,
        color: colors.text.muted,
      });
      this.add(this.shortcutComponent);
    }
  }

  /**
   * Focus the button
   */
  focus(): void {
    if (this.disabled || this.isFocused) return;

    this.isFocused = true;
    this.updateFocusStyles(true);
    this.callbacks.onFocus?.();
  }

  /**
   * Blur the button
   */
  blur(): void {
    if (!this.isFocused) return;

    this.isFocused = false;
    this.updateFocusStyles(false);
    this.callbacks.onBlur?.();
  }

  /**
   * Click the button
   */
  click(): void {
    if (this.disabled) return;
    this.callbacks.onClick?.();
  }

  /**
   * Set disabled state
   */
  setDisabled(disabled: boolean): void {
    if (this.disabled === disabled) return;

    this.disabled = disabled;
    const colors = getButtonColors(this.variant, disabled);
    this.backgroundColor = colors.bg;
    this.borderColor = colors.border;
    this.textComponent.color = colors.text;
    this.requestRender();
  }

  /**
   * Set button label
   */
  setLabel(label: string): void {
    this.textComponent.content = label;
    this.requestRender();
  }

  /**
   * Get renderable for focus management
   */
  getRenderable(): Renderable {
    return this;
  }

  /**
   * Update focus styles
   */
  private updateFocusStyles(focused: boolean): void {
    if (focused) {
      this.borderColor = colors.focus.border;
      this.backgroundColor = colors.focus.bg;
    } else {
      const colors = getButtonColors(this.variant, this.disabled);
      this.borderColor = colors.border;
      this.backgroundColor = colors.bg;
    }
    this.requestRender();
  }

  /**
   * Request render
   */
  private requestRender(): void {
    // Delegate to renderer if available
  }
}

function getButtonColors(
  variant: ButtonVariant,
  disabled: boolean,
): {
  bg: string;
  border: string;
  text: string;
} {
  if (disabled) {
    return {
      bg: colors.surface,
      border: colors.border,
      text: colors.text.disabled,
    };
  }

  switch (variant) {
    case 'primary':
      return {
        bg: colors.accent.primary,
        border: colors.accent.primary,
        text: colors.text.inverse,
      };
    case 'secondary':
      return {
        bg: colors.surface,
        border: colors.border,
        text: colors.text.primary,
      };
    case 'danger':
      return {
        bg: colors.error.default,
        border: colors.error.default,
        text: colors.text.inverse,
      };
    case 'ghost':
      return {
        bg: 'transparent',
        border: 'transparent',
        text: colors.text.secondary,
      };
    default:
      return {
        bg: colors.surface,
        border: colors.border,
        text: colors.text.primary,
      };
  }
}
