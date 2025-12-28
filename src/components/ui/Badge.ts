/**
 * Badge component for status indicators and labels
 * Inspired by Charm's badge patterns
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';
import { colors, spacing } from '../../theme';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info';

export interface BadgeOptions {
  variant?: BadgeVariant;
  size?: 'sm' | 'md' | 'lg';
}

export class Badge extends BoxRenderable {
  private textComponent: TextRenderable;
  private variant: BadgeVariant;

  constructor(
    renderer: CliRenderer,
    content: string,
    options: BadgeOptions = {},
  ) {
    const { variant = 'default', size = 'md' } = options;

    // Determine colors based on variant
    const variantColors = getBadgeColors(variant);

    // Size-based padding
    const padding = size === 'sm' ? spacing.xs : size === 'lg' ? spacing.sm : spacing.xs;
    const paddingX = size === 'sm' ? spacing.sm : size === 'lg' ? spacing.md : spacing.sm;

    super(renderer, {
      backgroundColor: variantColors.bg,
      borderColor: variantColors.border,
      border: true,
      padding: padding,
      paddingLeft: paddingX,
      paddingRight: paddingX,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    });

    this.variant = variant;

    // Create text component
    this.textComponent = new TextRenderable(renderer, {
      content,
      color: variantColors.text,
    });

    this.add(this.textComponent);
  }

  /**
   * Update badge content
   */
  setContent(content: string): void {
    this.textComponent.content = content;
    this.requestRender();
  }

  /**
   * Update badge variant
   */
  setVariant(variant: BadgeVariant): void {
    if (variant === this.variant) return;

    this.variant = variant;
    const colors = getBadgeColors(variant);

    this.backgroundColor = colors.bg;
    this.borderColor = colors.border;
    this.textComponent.color = colors.text;
    this.requestRender();
  }

  /**
   * Request render (delegates to parent or renderer)
   */
  private requestRender(): void {
    // This would typically call renderer.requestRender()
    // For now, we'll rely on OpenTUI's automatic rendering
  }
}

function getBadgeColors(variant: BadgeVariant): {
  bg: string;
  border: string;
  text: string;
} {
  switch (variant) {
    case 'success':
      return {
        bg: colors.success.bg,
        border: colors.success.default,
        text: colors.success.default,
      };
    case 'warning':
      return {
        bg: colors.warning.bg,
        border: colors.warning.default,
        text: colors.warning.default,
      };
    case 'error':
      return {
        bg: colors.error.bg,
        border: colors.error.default,
        text: colors.error.default,
      };
    case 'info':
      return {
        bg: colors.info.bg,
        border: colors.info.default,
        text: colors.info.default,
      };
    default:
      return {
        bg: colors.surface,
        border: colors.border,
        text: colors.text.secondary,
      };
  }
}
