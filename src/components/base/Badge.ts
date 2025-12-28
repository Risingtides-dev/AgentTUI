/**
 * Badge Component
 * 
 * Status indicator badge, inspired by Charm's badge patterns
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';
import { getTheme } from '../theme/Theme';

export type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'secondary';

export interface BadgeOptions {
  label: string;
  variant?: BadgeVariant;
  icon?: string; // Single character icon prefix
}

export class Badge {
  private box: BoxRenderable;
  private text: TextRenderable;
  private theme = getTheme();

  constructor(
    renderer: CliRenderer,
    options: BadgeOptions,
  ) {
    const { label, variant = 'primary', icon } = options;

    const colors = this.getVariantColors(variant);
    const displayText = icon ? `${icon} ${label}` : label;

    // Compact box with minimal padding
    this.box = new BoxRenderable(renderer, {
      border: true,
      borderColor: colors.border,
      backgroundColor: colors.background,
      padding: this.theme.spacing.xs,
      paddingLeft: this.theme.spacing.sm,
      paddingRight: this.theme.spacing.sm,
    });

    this.text = new TextRenderable(renderer, {
      content: displayText,
      color: colors.text,
    });

    this.box.add(this.text);
  }

  get renderable(): Renderable {
    return this.box;
  }

  setLabel(label: string): void {
    this.text.content = label;
  }

  setVariant(variant: BadgeVariant): void {
    const colors = this.getVariantColors(variant);
    this.box.borderColor = colors.border;
    this.box.backgroundColor = colors.background;
    this.text.color = colors.text;
  }

  private getVariantColors(variant: BadgeVariant): {
    border: string;
    background: string;
    text: string;
  } {
    const theme = this.theme;
    switch (variant) {
      case 'primary':
        return {
          border: theme.colors.primary,
          background: theme.colors.background.elevated,
          text: theme.colors.primary,
        };
      case 'success':
        return {
          border: theme.colors.success,
          background: theme.colors.background.elevated,
          text: theme.colors.success,
        };
      case 'warning':
        return {
          border: theme.colors.warning,
          background: theme.colors.background.elevated,
          text: theme.colors.warning,
        };
      case 'error':
        return {
          border: theme.colors.error,
          background: theme.colors.background.elevated,
          text: theme.colors.error,
        };
      case 'info':
        return {
          border: theme.colors.info,
          background: theme.colors.background.elevated,
          text: theme.colors.info,
        };
      case 'secondary':
        return {
          border: theme.colors.secondary,
          background: theme.colors.background.elevated,
          text: theme.colors.text.secondary,
        };
    }
  }
}
